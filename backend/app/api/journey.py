from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.user import User

journey_bp = Blueprint('journey', __name__)

@journey_bp.route('', methods=['GET'])
@jwt_required()
def get_journey_status():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({"message": "User not found"}), 404
        
    stages = [
        {"name": "Registration", "status": "pending"},
        {"name": "Application", "status": "pending"},
        {"name": "Documents", "status": "pending"},
        {"name": "Payment", "status": "pending"},
        {"name": "Approval", "status": "pending"},
        {"name": "Travel", "status": "pending"}
    ]
    
    needs_attention = []

    # 1. Registration
    if user.pilgrim_profile and user.pilgrim_profile.is_complete():
        stages[0]['status'] = 'completed'
    else:
        stages[0]['status'] = 'current'
        needs_attention.append({
            "message": "Your profile is incomplete. Please complete all fields.",
            "action": "/profile"
        })
        
    # Get active application
    app = next(iter(user.applications), None)
    
    if not app:
        if stages[0]['status'] == 'completed':
            stages[1]['status'] = 'current'
            needs_attention.append({
                "message": "You haven't created a Haj application yet.",
                "action": "/applications/new"
            })
        return jsonify({"stages": stages, "needs_attention": needs_attention}), 200

    # 2. Application
    if app.status in ['submitted', 'under_review', 'approved', 'rejected']:
        stages[1]['status'] = 'completed'
    elif app.status == 'draft':
        stages[1]['status'] = 'current'
        needs_attention.append({
            "message": f"Your application {app.application_no} is still in draft state.",
            "action": f"/applications/new?id={app.id}"
        })
        
    if stages[1]['status'] == 'pending' and stages[0]['status'] == 'completed':
        stages[1]['status'] = 'current'

    # 3. Documents
    required_docs = {'passport', 'aadhaar', 'photo', 'medical_certificate'}
    verified_docs = set(d.doc_type for d in app.documents if d.status == 'verified')
    rejected_docs = [d for d in app.documents if d.status == 'rejected']
    
    if required_docs.issubset(verified_docs):
        stages[2]['status'] = 'completed'
    elif stages[1]['status'] == 'completed':
        stages[2]['status'] = 'current'
        
        missing = required_docs - set(d.doc_type for d in app.documents if d.status != 'rejected')
        if missing:
            needs_attention.append({
                "message": f"Missing required documents: {', '.join(missing)}.",
                "action": f"/documents?appId={app.id}"
            })
        if rejected_docs:
            for rd in rejected_docs:
                needs_attention.append({
                    "message": f"Your {rd.doc_type} document was rejected. Reason: {rd.remarks}",
                    "action": f"/documents?appId={app.id}"
                })

    # 4. Payment
    has_paid = any(p.status == 'paid' for p in app.payments)
    has_failed = [p for p in app.payments if p.status == 'failed']
    
    if has_paid:
        stages[3]['status'] = 'completed'
    elif stages[1]['status'] == 'completed':
        stages[3]['status'] = 'current'
        if not app.payments:
            needs_attention.append({
                "message": "Please submit your offline payment details.",
                "action": f"/payments?appId={app.id}"
            })
        if has_failed:
            needs_attention.append({
                "message": "One of your payments failed. Please try again.",
                "action": f"/payments?appId={app.id}"
            })

    # 5. Approval
    if app.status == 'approved':
        stages[4]['status'] = 'completed'
    elif app.status == 'rejected':
        stages[4]['status'] = 'current'
        needs_attention.append({
            "message": f"Your application was rejected. Reason: {app.remarks}",
            "action": "/applications"
        })
    elif stages[1]['status'] == 'completed':
        stages[4]['status'] = 'pending'

    # 6. Travel
    if app.accommodation and app.transport:
        stages[5]['status'] = 'completed'
    elif stages[4]['status'] == 'completed':
        stages[5]['status'] = 'current'
        if not app.accommodation:
            needs_attention.append({
                "message": "Accommodation allocation is pending from admin.",
                "action": "/accommodation"
            })
        if not app.transport:
            needs_attention.append({
                "message": "Transport allocation is pending from admin.",
                "action": "/transport"
            })

    return jsonify({
        "stages": stages,
        "needs_attention": needs_attention
    }), 200
