from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, timezone
from app.extensions import db
from app.models.application import Application
from app.models.audit_log import AuditLog
from app.models.notification import Notification
from app.api.profile import is_profile_complete
from app.models.pilgrim_profile import PilgrimProfile

applications_bp = Blueprint('applications', __name__)

def create_audit_log(user_id, action, entity, entity_id):
    audit = AuditLog(
        user_id=user_id,
        action=action,
        entity=entity,
        entity_id=entity_id
    )
    db.session.add(audit)

def create_notification(user_id, title, message):
    notification = Notification(
        user_id=user_id,
        title=title,
        message=message
    )
    db.session.add(notification)

@applications_bp.route('', methods=['POST'])
@jwt_required()
def create_draft():
    user_id = get_jwt_identity()
    data = request.get_json()
    if not data:
        return jsonify({"message": "Invalid request"}), 400

    haj_year = data.get('haj_year')
    category = data.get('category')
    embarkation_point = data.get('embarkation_point')
    companions_count = data.get('companions_count', 0)

    if not haj_year or not isinstance(haj_year, int):
        return jsonify({"message": "Invalid request"}), 400

    if not category or category not in ['Azizia', 'Green']:
        return jsonify({"message": "Invalid request"}), 400

    if not embarkation_point:
        return jsonify({"message": "Invalid request"}), 400

    try:
        companions_count = int(companions_count)
        if companions_count < 0:
            raise ValueError
    except (TypeError, ValueError):
        return jsonify({"message": "Invalid request"}), 400

    new_app = Application(
        user_id=user_id,
        haj_year=haj_year,
        category=category,
        embarkation_point=embarkation_point,
        companions_count=companions_count,
        status='draft',
        application_no=None
    )
    
    db.session.add(new_app)
    db.session.commit()

    return jsonify({"message": "Draft created successfully"}), 201

@applications_bp.route('', methods=['GET'])
@jwt_required()
def list_applications():
    user_id = get_jwt_identity()
    apps = Application.query.filter_by(user_id=user_id).all()
    
    result = []
    for app in apps:
        result.append({
            "id": app.id,
            "application_no": app.application_no,
            "haj_year": app.haj_year,
            "category": app.category,
            "embarkation_point": app.embarkation_point,
            "companions_count": app.companions_count,
            "status": app.status,
            "remarks": app.remarks,
            "submitted_at": app.submitted_at.isoformat() if app.submitted_at else None,
            "created_at": app.created_at.isoformat() if app.created_at else None
        })
    
    return jsonify({"applications": result}), 200

@applications_bp.route('/<int:application_id>', methods=['GET'])
@jwt_required()
def get_application(application_id):
    user_id = int(get_jwt_identity())
    app = Application.query.get(application_id)
    
    if not app or app.user_id != user_id:
        return jsonify({"message": "Application not found"}), 404

    return jsonify({
        "application": {
            "id": app.id,
            "application_no": app.application_no,
            "haj_year": app.haj_year,
            "category": app.category,
            "embarkation_point": app.embarkation_point,
            "companions_count": app.companions_count,
            "status": app.status,
            "remarks": app.remarks,
            "submitted_at": app.submitted_at.isoformat() if app.submitted_at else None,
            "created_at": app.created_at.isoformat() if app.created_at else None
        }
    }), 200

@applications_bp.route('/<int:application_id>', methods=['PUT'])
@jwt_required()
def update_draft(application_id):
    user_id = int(get_jwt_identity())
    app = Application.query.get(application_id)
    
    if not app or app.user_id != user_id:
        return jsonify({"message": "Application not found"}), 404

    if app.status != 'draft':
        return jsonify({"message": "Only draft applications can be edited"}), 400

    data = request.get_json()
    if not data:
        return jsonify({"message": "Invalid request"}), 400

    if 'haj_year' in data:
        if isinstance(data['haj_year'], int):
            app.haj_year = data['haj_year']
        else:
            return jsonify({"message": "Invalid request"}), 400

    if 'category' in data:
        if data['category'] in ['Azizia', 'Green']:
            app.category = data['category']
        else:
            return jsonify({"message": "Invalid request"}), 400

    if 'embarkation_point' in data:
        app.embarkation_point = data['embarkation_point']

    if 'companions_count' in data:
        try:
            count = int(data['companions_count'])
            if count >= 0:
                app.companions_count = count
        except (TypeError, ValueError):
            return jsonify({"message": "Invalid request"}), 400

    db.session.commit()
    return jsonify({"message": "Application updated successfully"}), 200

@applications_bp.route('/<int:application_id>/submit', methods=['POST'])
@jwt_required()
def submit_application(application_id):
    user_id = int(get_jwt_identity())
    app = Application.query.get(application_id)
    
    if not app or app.user_id != user_id:
        return jsonify({"message": "Application not found"}), 404

    if app.status != 'draft':
        return jsonify({"message": "Only draft applications can be submitted"}), 400

    profile = PilgrimProfile.query.filter_by(user_id=user_id).first()
    if not profile or not is_profile_complete(profile):
        return jsonify({"message": "Complete your profile before submitting the application"}), 400

    # Generate application_no uniquely based on haj_year
    # Format: HAJ2026-00001
    year = app.haj_year
    # To avoid duplicates in high concurrency scenarios, locking or sequences are ideal, 
    # but here we'll compute max existing number for that year.
    count = Application.query.filter(
        Application.haj_year == year,
        Application.application_no.isnot(None)
    ).count()
    
    new_number = count + 1
    app.application_no = f"HAJ{year}-{new_number:05d}"
    app.status = 'submitted'
    app.submitted_at = datetime.now(timezone.utc)
    
    create_audit_log(
        user_id=user_id,
        action="application_submitted",
        entity="application",
        entity_id=app.id
    )
    
    create_notification(
        user_id=user_id,
        title="Application Submitted",
        message=f"Your Haj application {app.application_no} has been submitted successfully."
    )

    db.session.commit()

    return jsonify({
        "message": "Application submitted successfully",
        "application": {
            "id": app.id,
            "application_no": app.application_no,
            "status": app.status,
            "submitted_at": app.submitted_at.isoformat()
        }
    }), 200
