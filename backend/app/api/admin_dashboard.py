from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from app.extensions import db
from app.models.application import Application
from app.models.payment import Payment
from app.models.document import Document
from app.api.auth import role_required

admin_dashboard_bp = Blueprint('admin_dashboard', __name__)

@admin_dashboard_bp.route('/stats', methods=['GET'])
@jwt_required()
@role_required('admin')
def get_stats():
    total_apps = Application.query.count()
    draft = Application.query.filter_by(status='draft').count()
    submitted = Application.query.filter_by(status='submitted').count()
    under_review = Application.query.filter_by(status='under_review').count()
    approved = Application.query.filter_by(status='approved').count()
    rejected = Application.query.filter_by(status='rejected').count()

    pending_payments = Payment.query.filter_by(status='pending').count()
    paid_payments = Payment.query.filter_by(status='paid').count()

    pending_docs = Document.query.filter_by(status='pending').count()
    verified_docs = Document.query.filter_by(status='verified').count()
    rejected_docs = Document.query.filter_by(status='rejected').count()

    return jsonify({
        "total_applications": total_apps,
        "draft": draft,
        "submitted": submitted,
        "under_review": under_review,
        "approved": approved,
        "rejected": rejected,
        "pending_payments": pending_payments,
        "paid_payments": paid_payments,
        "pending_documents": pending_docs,
        "verified_documents": verified_docs,
        "rejected_documents": rejected_docs
    }), 200
