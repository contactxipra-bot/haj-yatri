from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import or_
from app.extensions import db
from app.models.application import Application
from app.models.user import User
from app.models.pilgrim_profile import PilgrimProfile
from app.models.audit_log import AuditLog
from app.models.notification import Notification
from app.api.auth import role_required
from app.utils import can_application_be_approved

admin_applications_bp = Blueprint('admin_applications', __name__)

@admin_applications_bp.route('', methods=['GET'])
@jwt_required()
@role_required('admin')
def list_applications():
    status = request.args.get('status')
    search = request.args.get('search')
    haj_year = request.args.get('haj_year')
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)

    if per_page > 50:
        per_page = 50

    query = Application.query.join(User).outerjoin(PilgrimProfile)

    if status:
        query = query.filter(Application.status == status)
    
    if haj_year:
        query = query.filter(Application.haj_year == int(haj_year))

    if search:
        search_pattern = f"%{search}%"
        query = query.filter(
            or_(
                Application.application_no.like(search_pattern),
                User.name.like(search_pattern),
                User.email.like(search_pattern),
                PilgrimProfile.passport_no.like(search_pattern)
            )
        )

    # Sort newest first
    query = query.order_by(Application.created_at.desc())

    paginated = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        "applications": [{
            "id": app.id,
            "application_no": app.application_no,
            "status": app.status,
            "haj_year": app.haj_year,
            "category": app.category,
            "submitted_at": app.submitted_at.isoformat() if app.submitted_at else None,
            "pilgrim": {
                "name": app.user.name,
                "email": app.user.email,
                "phone": app.user.phone,
                "passport_no": app.user.pilgrim_profile.passport_no if app.user.pilgrim_profile else None
            }
        } for app in paginated.items],
        "pagination": {
            "page": paginated.page,
            "per_page": paginated.per_page,
            "total": paginated.total,
            "pages": paginated.pages
        }
    }), 200

@admin_applications_bp.route('/<int:application_id>', methods=['GET'])
@jwt_required()
@role_required('admin')
def view_application(application_id):
    app = Application.query.get(application_id)
    if not app:
        return jsonify({"message": "Application not found"}), 404

    profile = app.user.pilgrim_profile
    
    return jsonify({
        "application": {
            "id": app.id,
            "application_no": app.application_no,
            "status": app.status,
            "haj_year": app.haj_year,
            "category": app.category,
            "embarkation_point": app.embarkation_point,
            "companions_count": app.companions_count,
            "remarks": app.remarks,
            "submitted_at": app.submitted_at.isoformat() if app.submitted_at else None
        },
        "pilgrim": {
            "id": app.user.id,
            "name": app.user.name,
            "email": app.user.email,
            "phone": app.user.phone,
            "profile": {
                "dob": profile.dob.isoformat() if profile and profile.dob else None,
                "gender": profile.gender if profile else None,
                "address": profile.address if profile else None,
                "city": profile.city if profile else None,
                "state": profile.state if profile else None,
                "pincode": profile.pincode if profile else None,
                "passport_no": profile.passport_no if profile else None,
                "passport_expiry": profile.passport_expiry.isoformat() if profile and profile.passport_expiry else None,
                "aadhaar_no": profile.aadhaar_no if profile else None
            } if profile else None
        },
        "documents": [{
            "id": d.id,
            "doc_type": d.doc_type,
            "status": d.status,
            "remarks": d.remarks
        } for d in app.documents],
        "payments": [{
            "id": p.id,
            "amount": float(p.amount),
            "mode": p.payment_mode,
            "status": p.status,
            "receipt_no": p.receipt_no
        } for p in app.payments],
        "accommodation": {
            "id": app.accommodation.id,
            "building_name": app.accommodation.building_name,
            "room_no": app.accommodation.room_no,
            "city": app.accommodation.city,
            "check_in_date": app.accommodation.check_in_date.isoformat(),
            "check_out_date": app.accommodation.check_out_date.isoformat()
        } if app.accommodation else None,
        "transport": {
            "id": app.transport.id,
            "mode": app.transport.mode,
            "carrier_name": app.transport.carrier_name,
            "from_location": app.transport.from_location,
            "to_location": app.transport.to_location,
            "departure_datetime": app.transport.departure_datetime.isoformat()
        } if app.transport else None
    }), 200

@admin_applications_bp.route('/<int:application_id>/review', methods=['POST'])
@jwt_required()
@role_required('admin')
def move_to_review(application_id):
    admin_id = int(get_jwt_identity())
    app = Application.query.get(application_id)
    
    if not app:
        return jsonify({"message": "Application not found"}), 404
        
    if app.status != 'submitted':
        return jsonify({"message": "Application must be in submitted state"}), 400

    app.status = 'under_review'

    audit = AuditLog(
        user_id=admin_id,
        action="application_under_review",
        entity="application",
        entity_id=app.id
    )
    db.session.add(audit)

    notif = Notification(
        user_id=app.user_id,
        title="Application Under Review",
        message="Your Haj application is now under review."
    )
    db.session.add(notif)
    
    db.session.commit()
    return jsonify({"message": "Application moved to under review successfully", "status": app.status}), 200

@admin_applications_bp.route('/<int:application_id>/approve', methods=['POST'])
@jwt_required()
@role_required('admin')
def approve_application(application_id):
    admin_id = int(get_jwt_identity())
    app = Application.query.get(application_id)
    
    if not app:
        return jsonify({"message": "Application not found"}), 404
        
    if app.status not in ['submitted', 'under_review']:
        return jsonify({"message": "Application must be submitted or under review"}), 400

    if not app.user.pilgrim_profile or not app.user.pilgrim_profile.is_complete():
        return jsonify({"message": "Profile is incomplete"}), 400

    if not can_application_be_approved(app):
        return jsonify({
            "message": "Application cannot be approved until all required documents are verified and payment is confirmed"
        }), 400

    data = request.get_json() or {}
    remarks = data.get('remarks')

    app.status = 'approved'
    if remarks:
        app.remarks = remarks

    audit = AuditLog(
        user_id=admin_id,
        action="application_approved",
        entity="application",
        entity_id=app.id
    )
    db.session.add(audit)

    notif = Notification(
        user_id=app.user_id,
        title="Application Approved",
        message=f"Your Haj application {app.application_no} has been approved."
    )
    db.session.add(notif)
    
    db.session.commit()
    return jsonify({
        "message": "Application approved successfully", 
        "application": {
            "id": app.id,
            "status": app.status,
            "remarks": app.remarks
        }
    }), 200

@admin_applications_bp.route('/<int:application_id>/reject', methods=['POST'])
@jwt_required()
@role_required('admin')
def reject_application(application_id):
    admin_id = int(get_jwt_identity())
    app = Application.query.get(application_id)
    
    if not app:
        return jsonify({"message": "Application not found"}), 404

    data = request.get_json()
    if not data or not data.get('remarks') or not data.get('remarks').strip():
        return jsonify({"message": "Remarks are required"}), 400

    app.status = 'rejected'
    app.remarks = data['remarks'].strip()

    audit = AuditLog(
        user_id=admin_id,
        action="application_rejected",
        entity="application",
        entity_id=app.id
    )
    db.session.add(audit)

    notif = Notification(
        user_id=app.user_id,
        title="Application Rejected",
        message=f"Your Haj application was rejected. Reason: {app.remarks}"
    )
    db.session.add(notif)
    
    db.session.commit()
    return jsonify({"message": "Application rejected successfully"}), 200
