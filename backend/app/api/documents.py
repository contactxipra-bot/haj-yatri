import os
import uuid
from datetime import datetime, timezone
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from app.extensions import db
from app.models.application import Application
from app.models.document import Document
from app.models.audit_log import AuditLog
from app.models.notification import Notification
from app.api.auth import role_required

documents_bp = Blueprint('documents', __name__)

ALLOWED_EXTENSIONS = {'pdf', 'jpg', 'jpeg', 'png'}
ALLOWED_DOC_TYPES = {'passport', 'aadhaar', 'photo', 'medical_certificate'}
MAX_FILE_SIZE = 2 * 1024 * 1024  # 2 MB

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def validate_upload(file):
    if not file:
        return {"message": "File is required"}, 400
    
    if not allowed_file(file.filename):
        return {"message": "Unsupported file type"}, 400
    
    # Read file size
    file.seek(0, os.SEEK_END)
    file_size = file.tell()
    file.seek(0)
    
    if file_size > MAX_FILE_SIZE:
        return {"message": "File size must not exceed 2 MB"}, 400
        
    return None, file_size


def _get_upload_dir():
    configured = current_app.config.get('UPLOAD_FOLDER')
    if configured:
        upload_dir = configured if os.path.isabs(configured) else os.path.abspath(
            os.path.join(current_app.root_path, '..', configured)
        )
    else:
        upload_dir = os.path.abspath(os.path.join(current_app.root_path, '..', 'uploads'))
    os.makedirs(upload_dir, exist_ok=True)
    return upload_dir


def _save_uploaded_file(file, old_stored_path=None):
    upload_dir = _get_upload_dir()
    if old_stored_path:
        old_candidates = [
            os.path.join(upload_dir, os.path.basename(old_stored_path)),
            os.path.join(current_app.root_path, '..', old_stored_path),
        ]
        for old_path in old_candidates:
            if os.path.exists(old_path):
                os.remove(old_path)
                break

    ext = file.filename.rsplit('.', 1)[1].lower()
    unique_filename = f"{uuid.uuid4()}.{ext}"
    stored_path = os.path.join('uploads', unique_filename)
    full_path = os.path.join(upload_dir, unique_filename)
    file.save(full_path)
    return stored_path

@documents_bp.route('/application/<int:application_id>', methods=['POST'])
@jwt_required()
def upload_document(application_id):
    user_id = int(get_jwt_identity())
    app = Application.query.get(application_id)
    
    if not app or app.user_id != user_id:
        return jsonify({"message": "Application not found"}), 404

    doc_type = request.form.get('doc_type')
    if not doc_type or doc_type not in ALLOWED_DOC_TYPES:
        return jsonify({"message": "Invalid document type"}), 400
        
    # Check if a document of this type already exists and isn't rejected
    existing = Document.query.filter_by(application_id=application_id, doc_type=doc_type).first()
    if existing and existing.status != 'rejected':
        return jsonify({"message": f"{doc_type} already uploaded and is not rejected"}), 400

    if 'file' not in request.files:
        return jsonify({"message": "File is required"}), 400

    file = request.files['file']
    error_res, file_size_or_status = validate_upload(file)
    if error_res:
        return jsonify(error_res), file_size_or_status
    file_size = file_size_or_status

    stored_path = _save_uploaded_file(file, existing.stored_path if existing else None)

    if existing:
        existing.original_filename = secure_filename(file.filename)
        existing.stored_path = stored_path
        existing.file_size = file_size
        existing.status = 'pending'
        existing.remarks = None
        existing.verified_by = None
        existing.verified_at = None
        existing.uploaded_at = datetime.now(timezone.utc)
        doc = existing
    else:
        doc = Document(
            application_id=application_id,
            doc_type=doc_type,
            original_filename=secure_filename(file.filename),
            stored_path=stored_path,
            file_size=file_size,
            status='pending'
        )
        db.session.add(doc)

    db.session.commit()

    return jsonify({
        "message": "Document uploaded successfully",
        "document": {
            "id": doc.id,
            "doc_type": doc.doc_type,
            "original_filename": doc.original_filename,
            "file_size": doc.file_size,
            "status": doc.status
        }
    }), 201

@documents_bp.route('/<int:document_id>/reupload', methods=['PUT', 'POST'])
@jwt_required()
def reupload_document(document_id):
    user_id = int(get_jwt_identity())
    doc = Document.query.get(document_id)
    
    if not doc or doc.application.user_id != user_id:
        return jsonify({"message": "Document not found"}), 404

    if doc.status != 'rejected':
        return jsonify({"message": "Only rejected documents can be re-uploaded"}), 400

    if 'file' not in request.files:
        return jsonify({"message": "File is required"}), 400

    file = request.files['file']
    error_res, file_size_or_status = validate_upload(file)
    if error_res:
        return jsonify(error_res), file_size_or_status
    file_size = file_size_or_status

    stored_path = _save_uploaded_file(file, doc.stored_path)

    doc.original_filename = secure_filename(file.filename)
    doc.stored_path = stored_path
    doc.file_size = file_size
    doc.status = 'pending'
    doc.remarks = None
    doc.verified_by = None
    doc.verified_at = None
    doc.uploaded_at = datetime.now(timezone.utc)

    db.session.commit()

    return jsonify({
        "message": "Document re-uploaded successfully",
        "document": {
            "id": doc.id,
            "doc_type": doc.doc_type,
            "original_filename": doc.original_filename,
            "file_size": doc.file_size,
            "status": doc.status
        }
    }), 200

@documents_bp.route('/application/<int:application_id>', methods=['GET'])
@jwt_required()
def get_own_documents(application_id):
    user_id = int(get_jwt_identity())
    app = Application.query.get(application_id)
    
    if not app or app.user_id != user_id:
        return jsonify({"message": "Application not found"}), 404

    docs = Document.query.filter_by(application_id=application_id).all()
    
    return jsonify({
        "documents": [{
            "id": d.id,
            "doc_type": d.doc_type,
            "original_filename": d.original_filename,
            "file_size": d.file_size,
            "status": d.status,
            "remarks": d.remarks,
            "uploaded_at": d.uploaded_at.isoformat() if d.uploaded_at else None
        } for d in docs]
    }), 200

@documents_bp.route('/admin/application/<int:application_id>', methods=['GET'])
@jwt_required()
@role_required('admin')
def admin_get_documents(application_id):
    docs = Document.query.filter_by(application_id=application_id).all()
    
    return jsonify({
        "documents": [{
            "id": d.id,
            "doc_type": d.doc_type,
            "original_filename": d.original_filename,
            "file_size": d.file_size,
            "status": d.status,
            "remarks": d.remarks,
            "uploaded_at": d.uploaded_at.isoformat() if d.uploaded_at else None
        } for d in docs]
    }), 200

@documents_bp.route('/<int:document_id>/verify', methods=['POST'])
@jwt_required()
@role_required('admin')
def admin_verify_document(document_id):
    admin_id = int(get_jwt_identity())
    doc = Document.query.get(document_id)
    
    if not doc:
        return jsonify({"message": "Document not found"}), 404

    doc.status = 'verified'
    doc.verified_by = admin_id
    doc.verified_at = datetime.now(timezone.utc)
    doc.remarks = None

    audit = AuditLog(
        user_id=admin_id,
        action="document_verified",
        entity="document",
        entity_id=doc.id
    )
    db.session.add(audit)

    notif = Notification(
        user_id=doc.application.user_id,
        title="Document Verified",
        message=f"Your {doc.doc_type.replace('_', ' ')} document has been verified."
    )
    db.session.add(notif)
    
    db.session.commit()

    return jsonify({"message": "Document verified successfully"}), 200

@documents_bp.route('/<int:document_id>/reject', methods=['POST'])
@jwt_required()
@role_required('admin')
def admin_reject_document(document_id):
    admin_id = int(get_jwt_identity())
    doc = Document.query.get(document_id)
    
    if not doc:
        return jsonify({"message": "Document not found"}), 404

    data = request.get_json()
    if not data or not data.get('remarks') or not data.get('remarks').strip():
        return jsonify({"message": "Remarks are REQUIRED."}), 400

    doc.status = 'rejected'
    doc.verified_by = admin_id
    doc.verified_at = datetime.now(timezone.utc)
    doc.remarks = data['remarks'].strip()

    audit = AuditLog(
        user_id=admin_id,
        action="document_rejected",
        entity="document",
        entity_id=doc.id
    )
    db.session.add(audit)

    notif = Notification(
        user_id=doc.application.user_id,
        title="Document Rejected",
        message=f"Your {doc.doc_type.replace('_', ' ')} document was rejected. Reason: {doc.remarks}"
    )
    db.session.add(notif)
    
    db.session.commit()

    return jsonify({"message": "Document rejected successfully"}), 200
