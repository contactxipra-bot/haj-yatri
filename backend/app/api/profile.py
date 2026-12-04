from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.pilgrim_profile import PilgrimProfile
from app.models.user import User
from datetime import datetime

profile_bp = Blueprint('profile', __name__)

def is_profile_complete(profile):
    required_fields = [
        profile.dob,
        profile.gender,
        profile.address,
        profile.city,
        profile.state,
        profile.pincode,
        profile.passport_no,
        profile.passport_expiry,
        profile.aadhaar_no,
        profile.emergency_contact_name,
        profile.emergency_contact_phone
    ]
    return all(field is not None and str(field).strip() != '' for field in required_fields)

@profile_bp.route('', methods=['GET'])
@jwt_required()
def get_profile():
    user_id = get_jwt_identity()
    profile = PilgrimProfile.query.filter_by(user_id=user_id).first()
    if not profile:
        return jsonify({"message": "Profile not found"}), 404

    profile_data = {
        "id": profile.id,
        "user_id": profile.user_id,
        "dob": profile.dob.isoformat() if profile.dob else None,
        "gender": profile.gender,
        "address": profile.address,
        "city": profile.city,
        "state": profile.state,
        "pincode": profile.pincode,
        "passport_no": profile.passport_no,
        "passport_expiry": profile.passport_expiry.isoformat() if profile.passport_expiry else None,
        "aadhaar_no": profile.aadhaar_no,
        "emergency_contact_name": profile.emergency_contact_name,
        "emergency_contact_phone": profile.emergency_contact_phone
    }
    
    return jsonify({
        "profile": profile_data,
        "is_complete": is_profile_complete(profile)
    }), 200

@profile_bp.route('', methods=['PUT'])
@jwt_required()
def update_profile():
    user_id = get_jwt_identity()
    profile = PilgrimProfile.query.filter_by(user_id=user_id).first()
    if not profile:
        return jsonify({"message": "Profile not found"}), 404

    data = request.get_json()
    if not data:
        return jsonify({"message": "Invalid request"}), 400

    # Validate pincode
    pincode = data.get('pincode')
    if pincode and (len(pincode) != 6 or not pincode.isdigit()):
        return jsonify({"message": "Invalid request"}), 400

    # Validate emergency phone
    emergency_phone = data.get('emergency_contact_phone')
    if emergency_phone and (len(emergency_phone) != 10 or not emergency_phone.isdigit()):
        return jsonify({"message": "Invalid request"}), 400

    # Validate aadhaar
    aadhaar_no = data.get('aadhaar_no')
    if aadhaar_no and (len(aadhaar_no) != 12 or not aadhaar_no.isdigit()):
        return jsonify({"message": "Invalid request"}), 400

    # Update fields safely
    safe_fields = [
        'gender', 'address', 'city', 'state', 'pincode', 
        'passport_no', 'aadhaar_no', 'emergency_contact_name', 'emergency_contact_phone'
    ]
    for field in safe_fields:
        if field in data:
            setattr(profile, field, data[field])

    # Handle dates
    if 'dob' in data and data['dob']:
        try:
            profile.dob = datetime.strptime(data['dob'], '%Y-%m-%d').date()
        except ValueError:
            return jsonify({"message": "Invalid request"}), 400

    if 'passport_expiry' in data and data['passport_expiry']:
        try:
            profile.passport_expiry = datetime.strptime(data['passport_expiry'], '%Y-%m-%d').date()
        except ValueError:
            return jsonify({"message": "Invalid request"}), 400

    db.session.commit()

    return jsonify({"message": "Profile updated successfully"}), 200
