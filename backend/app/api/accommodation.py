from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.application import Application
from app.models.accommodation import Accommodation
from app.models.audit_log import AuditLog
from app.models.notification import Notification
from app.api.auth import role_required

accommodation_bp = Blueprint('accommodation', __name__)

@accommodation_bp.route('/application/<int:application_id>', methods=['GET'])
@jwt_required()
def get_accommodation(application_id):
    user_id = int(get_jwt_identity())
    app = Application.query.get(application_id)
    
    if not app:
        return jsonify({"message": "Application not found"}), 404
        
    # Security: If pilgrim, must be their own application
    user = db.session.query(Application).join(Application.user).filter(Application.id == application_id).first().user
    
    # If the user is a pilgrim, they can only view their own
    is_admin = False
    current_user_obj = db.session.query(db.Model._decl_class_registry.get('User')).get(user_id)
    if current_user_obj and current_user_obj.role == 'admin':
        is_admin = True
        
    if not is_admin and app.user_id != user_id:
        return jsonify({"message": "Unauthorized"}), 403

    acc = app.accommodation
    if not acc:
        return jsonify({"message": "No accommodation allocated yet"}), 404
        
    return jsonify({
        "accommodation": {
            "id": acc.id,
            "building_name": acc.building_name,
            "room_no": acc.room_no,
            "city": acc.city,
            "check_in_date": acc.check_in_date.isoformat(),
            "check_out_date": acc.check_out_date.isoformat()
        }
    }), 200

@accommodation_bp.route('/application/<int:application_id>', methods=['POST'])
@jwt_required()
@role_required('admin')
def create_accommodation(application_id):
    admin_id = int(get_jwt_identity())
    app = Application.query.get(application_id)
    
    if not app:
        return jsonify({"message": "Application not found"}), 404
        
    if app.status != 'approved':
        return jsonify({"message": "Application must be approved first"}), 400
        
    if app.accommodation:
        return jsonify({"message": "Accommodation already allocated"}), 409

    data = request.get_json()
    if not data:
        return jsonify({"message": "Invalid request"}), 400

    required_fields = ['building_name', 'room_no', 'city', 'check_in_date', 'check_out_date']
    if not all(k in data and data[k] for k in required_fields):
        return jsonify({"message": "Missing required fields"}), 400

    try:
        check_in = datetime.strptime(data['check_in_date'], '%Y-%m-%d').date()
        check_out = datetime.strptime(data['check_out_date'], '%Y-%m-%d').date()
    except ValueError:
        return jsonify({"message": "Invalid date format. Use YYYY-MM-DD"}), 400

    acc = Accommodation(
        application_id=application_id,
        building_name=data['building_name'],
        room_no=data['room_no'],
        city=data['city'],
        check_in_date=check_in,
        check_out_date=check_out
    )
    db.session.add(acc)

    audit = AuditLog(
        user_id=admin_id,
        action="accommodation_allocated",
        entity="accommodation",
        entity_id=application_id
    )
    db.session.add(audit)

    notif = Notification(
        user_id=app.user_id,
        title="Accommodation Allotted",
        message=f"Accommodation allotted at {acc.building_name}, Room {acc.room_no}, {acc.city}."
    )
    db.session.add(notif)
    
    db.session.commit()
    
    return jsonify({"message": "Accommodation allocated successfully", "id": acc.id}), 201

@accommodation_bp.route('/<int:accommodation_id>', methods=['PUT'])
@jwt_required()
@role_required('admin')
def update_accommodation(accommodation_id):
    admin_id = int(get_jwt_identity())
    acc = Accommodation.query.get(accommodation_id)
    
    if not acc:
        return jsonify({"message": "Accommodation not found"}), 404

    data = request.get_json()
    if not data:
        return jsonify({"message": "Invalid request"}), 400

    if 'building_name' in data: acc.building_name = data['building_name']
    if 'room_no' in data: acc.room_no = data['room_no']
    if 'city' in data: acc.city = data['city']
    if 'check_in_date' in data: 
        try: acc.check_in_date = datetime.strptime(data['check_in_date'], '%Y-%m-%d').date()
        except: pass
    if 'check_out_date' in data:
        try: acc.check_out_date = datetime.strptime(data['check_out_date'], '%Y-%m-%d').date()
        except: pass

    audit = AuditLog(
        user_id=admin_id,
        action="accommodation_updated",
        entity="accommodation",
        entity_id=acc.id
    )
    db.session.add(audit)
    db.session.commit()
    
    return jsonify({"message": "Accommodation updated successfully"}), 200

@accommodation_bp.route('/<int:accommodation_id>', methods=['DELETE'])
@jwt_required()
@role_required('admin')
def delete_accommodation(accommodation_id):
    admin_id = int(get_jwt_identity())
    acc = Accommodation.query.get(accommodation_id)
    
    if not acc:
        return jsonify({"message": "Accommodation not found"}), 404

    db.session.delete(acc)

    audit = AuditLog(
        user_id=admin_id,
        action="accommodation_deleted",
        entity="accommodation",
        entity_id=accommodation_id
    )
    db.session.add(audit)
    db.session.commit()
    
    return jsonify({"message": "Accommodation deleted successfully"}), 200
