from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from app.models.audit_log import AuditLog
from app.api.auth import role_required

admin_audit_bp = Blueprint('admin_audit', __name__)

@admin_audit_bp.route('', methods=['GET'])
@jwt_required()
@role_required('admin')
def get_audit_logs():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 50, type=int)
    action = request.args.get('action')
    entity = request.args.get('entity')

    query = AuditLog.query
    if action: query = query.filter_by(action=action)
    if entity: query = query.filter_by(entity=entity)
    
    query = query.order_by(AuditLog.created_at.desc())
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        "audit_logs": [{
            "id": a.id,
            "user_id": a.user_id,
            "user_email": a.user.email if a.user else None,
            "action": a.action,
            "entity": a.entity,
            "entity_id": a.entity_id,
            "created_at": a.created_at.isoformat()
        } for a in paginated.items],
        "pagination": {
            "page": paginated.page,
            "per_page": paginated.per_page,
            "total": paginated.total,
            "pages": paginated.pages
        }
    }), 200
