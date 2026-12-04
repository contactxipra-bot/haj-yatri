from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from app.models.application import Application
from app.models.payment import Payment
from app.models.document import Document
from app.api.auth import role_required

admin_reports_bp = Blueprint('admin_reports', __name__)

@admin_reports_bp.route('/applications', methods=['GET'])
@jwt_required()
@role_required('admin')
def report_applications():
    status = request.args.get('status')
    haj_year = request.args.get('haj_year')
    category = request.args.get('category')
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 50, type=int)

    query = Application.query
    if status: query = query.filter_by(status=status)
    if haj_year: query = query.filter_by(haj_year=int(haj_year))
    if category: query = query.filter_by(category=category)
    
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        "data": [{
            "application_no": a.application_no,
            "status": a.status,
            "haj_year": a.haj_year,
            "category": a.category,
            "embarkation_point": a.embarkation_point
        } for a in paginated.items],
        "pagination": {
            "page": paginated.page,
            "per_page": paginated.per_page,
            "total": paginated.total,
            "pages": paginated.pages
        }
    }), 200

@admin_reports_bp.route('/payments', methods=['GET'])
@jwt_required()
@role_required('admin')
def report_payments():
    status = request.args.get('status')
    payment_mode = request.args.get('payment_mode')
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 50, type=int)

    query = Payment.query
    if status: query = query.filter_by(status=status)
    if payment_mode: query = query.filter_by(payment_mode=payment_mode)
    
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        "data": [{
            "application_no": p.application.application_no if p.application else None,
            "amount": float(p.amount),
            "mode": p.payment_mode,
            "status": p.status,
            "receipt_no": p.receipt_no,
            "created_at": p.created_at.isoformat()
        } for p in paginated.items],
        "pagination": {
            "page": paginated.page,
            "per_page": paginated.per_page,
            "total": paginated.total,
            "pages": paginated.pages
        }
    }), 200

@admin_reports_bp.route('/documents', methods=['GET'])
@jwt_required()
@role_required('admin')
def report_documents():
    status = request.args.get('status')
    doc_type = request.args.get('doc_type')
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 50, type=int)

    query = Document.query
    if status: query = query.filter_by(status=status)
    if doc_type: query = query.filter_by(doc_type=doc_type)
    
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        "data": [{
            "application_no": d.application.application_no if d.application else None,
            "doc_type": d.doc_type,
            "status": d.status,
            "original_filename": d.original_filename,
            "uploaded_at": d.uploaded_at.isoformat()
        } for d in paginated.items],
        "pagination": {
            "page": paginated.page,
            "per_page": paginated.per_page,
            "total": paginated.total,
            "pages": paginated.pages
        }
    }), 200
