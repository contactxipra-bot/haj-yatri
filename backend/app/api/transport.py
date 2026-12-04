from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.application import Application
from app.models.transport import Transport
from app.models.audit_log import AuditLog
from app.models.notification import Notification
from app.api.auth import role_required

transport_bp = Blueprint('transport', __name__)

@transport_bp.route('/application/<int:application_id>', methods=['GET'])
@jwt_required()
def get_transport(application_id):
    user_id = int(get_jwt_identity())
    app = Application.query.get(application_id)
    
    if not app:
        return jsonify({"message": "Application not found"}), 404
        
    is_admin = False
    current_user_obj = db.session.query(db.Model._decl_class_registry.get('User')).get(user_id)
    if current_user_obj and current_user_obj.role == 'admin':
        is_admin = True
        
    if not is_admin and app.user_id != user_id:
        return jsonify({"message": "Unauthorized"}), 403

    trans = app.transport
    if not trans:
        return jsonify({"message": "No transport allocated yet"}), 404
        
    return jsonify({
        "transport": {
            "id": trans.id,
            "mode": trans.mode,
            "carrier_name": trans.carrier_name,
            "pnr_no": trans.pnr_no,
            "from_location": trans.from_location,
            "to_location": trans.to_location,
            "departure_datetime": trans.departure_datetime.isoformat()
        }
    }), 200

@transport_bp.route('/application/<int:application_id>', methods=['POST'])
@jwt_required()
@role_required('admin')
def create_transport(application_id):
    admin_id = int(get_jwt_identity())
    app = Application.query.get(application_id)
    
    if not app:
        return jsonify({"message": "Application not found"}), 404
        
    if app.status != 'approved':
        return jsonify({"message": "Application must be approved first"}), 400
        
    if app.transport:
        return jsonify({"message": "Transport already allocated"}), 409

    data = request.get_json()
    if not data:
        return jsonify({"message": "Invalid request"}), 400

    required_fields = ['mode', 'carrier_name', 'from_location', 'to_location', 'departure_datetime']
    if not all(k in data and data[k] for k in required_fields):
        return jsonify({"message": "Missing required fields"}), 400

    if data['mode'] not in ['flight', 'bus']:
        return jsonify({"message": "Mode must be flight or bus"}), 400

    try:
        dep_time = datetime.fromisoformat(data['departure_datetime'].replace('Z', '+00:00'))
    except ValueError:
        return jsonify({"message": "Invalid datetime format"}), 400

    trans = Transport(
        application_id=application_id,
        mode=data['mode'],
        carrier_name=data['carrier_name'],
        pnr_no=data.get('pnr_no'),
        from_location=data['from_location'],
        to_location=data['to_location'],
        departure_datetime=dep_time
    )
    db.session.add(trans)

    audit = AuditLog(
        user_id=admin_id,
        action="transport_allocated",
        entity="transport",
        entity_id=application_id
    )
    db.session.add(audit)

    notif = Notification(
        user_id=app.user_id,
        title="Travel Details Allotted",
        message=f"Your {trans.mode} journey from {trans.from_location} to {trans.to_location} has been allotted."
    )
    db.session.add(notif)
    
    db.session.commit()
    
    return jsonify({"message": "Transport allocated successfully", "id": trans.id}), 201

@transport_bp.route('/<int:transport_id>', methods=['PUT'])
@jwt_required()
@role_required('admin')
def update_transport(transport_id):
    admin_id = int(get_jwt_identity())
    trans = Transport.query.get(transport_id)
    
    if not trans:
        return jsonify({"message": "Transport not found"}), 404

    data = request.get_json()
    if not data:
        return jsonify({"message": "Invalid request"}), 400

    if 'mode' in data and data['mode'] in ['flight', 'bus']: trans.mode = data['mode']
    if 'carrier_name' in data: trans.carrier_name = data['carrier_name']
    if 'pnr_no' in data: trans.pnr_no = data['pnr_no']
    if 'from_location' in data: trans.from_location = data['from_location']
    if 'to_location' in data: trans.to_location = data['to_location']
    if 'departure_datetime' in data: 
        try: trans.departure_datetime = datetime.fromisoformat(data['departure_datetime'].replace('Z', '+00:00'))
        except: pass

    audit = AuditLog(
        user_id=admin_id,
        action="transport_updated",
        entity="transport",
        entity_id=trans.id
    )
    db.session.add(audit)
    db.session.commit()
    
    return jsonify({"message": "Transport updated successfully"}), 200

@transport_bp.route('/<int:transport_id>', methods=['DELETE'])
@jwt_required()
@role_required('admin')
def delete_transport(transport_id):
    admin_id = int(get_jwt_identity())
    trans = Transport.query.get(transport_id)
    
    if not trans:
        return jsonify({"message": "Transport not found"}), 404

    db.session.delete(trans)

    audit = AuditLog(
        user_id=admin_id,
        action="transport_deleted",
        entity="transport",
        entity_id=transport_id
    )
    db.session.add(audit)
    db.session.commit()
    
    return jsonify({"message": "Transport deleted successfully"}), 200
