from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import or_
from app.extensions import db
from app.models.notification import Notification
from app.models.audit_log import AuditLog
from app.api.auth import role_required

notifications_bp = Blueprint('notifications', __name__)

@notifications_bp.route('', methods=['GET'])
@jwt_required()
def get_my_notifications():
    user_id = int(get_jwt_identity())
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)

    query = Notification.query.filter(or_(Notification.user_id == user_id, Notification.user_id.is_(None))).order_by(Notification.created_at.desc())
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        "notifications": [{
            "id": n.id,
            "title": n.title,
            "message": n.message,
            "is_read": n.is_read,
            "created_at": n.created_at.isoformat(),
            "is_broadcast": n.user_id is None
        } for n in paginated.items],
        "pagination": {
            "page": paginated.page,
            "per_page": paginated.per_page,
            "total": paginated.total,
            "pages": paginated.pages
        }
    }), 200

@notifications_bp.route('/unread-count', methods=['GET'])
@jwt_required()
def get_unread_count():
    user_id = int(get_jwt_identity())
    count = Notification.query.filter(
        or_(Notification.user_id == user_id, Notification.user_id.is_(None)),
        Notification.is_read == False
    ).count()

    return jsonify({"unread_count": count}), 200

@notifications_bp.route('/<int:notification_id>/read', methods=['POST'])
@jwt_required()
def mark_as_read(notification_id):
    user_id = int(get_jwt_identity())
    n = Notification.query.get(notification_id)
    
    if not n:
        return jsonify({"message": "Notification not found"}), 404

    if n.user_id is not None and n.user_id != user_id:
        return jsonify({"message": "Unauthorized"}), 403

    n.is_read = True
    db.session.commit()
    
    return jsonify({"message": "Notification marked as read"}), 200

@notifications_bp.route('/broadcast', methods=['POST'])
@jwt_required()
@role_required('admin')
def broadcast_notification():
    admin_id = int(get_jwt_identity())
    data = request.get_json()
    
    if not data or not data.get('title') or not data.get('message'):
        return jsonify({"message": "Title and message are required"}), 400

    n = Notification(
        user_id=None,
        title=data['title'],
        message=data['message']
    )
    db.session.add(n)

    audit = AuditLog(
        user_id=admin_id,
        action="announcement_broadcast",
        entity="notification",
        entity_id=0 # 0 for broadcast since ID might not exist yet before flush
    )
    db.session.add(audit)
    
    db.session.commit()
    
    audit.entity_id = n.id
    db.session.commit()

    return jsonify({"message": "Broadcast sent successfully"}), 201
