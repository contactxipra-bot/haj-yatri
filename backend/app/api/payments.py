from datetime import datetime, timezone
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.application import Application
from app.models.payment import Payment
from app.models.audit_log import AuditLog
from app.models.notification import Notification
from app.api.auth import role_required

payments_bp = Blueprint('payments', __name__)

ALLOWED_PAYMENT_MODES = {'NEFT', 'Cheque', 'DD', 'Cash'}

@payments_bp.route('/application/<int:application_id>', methods=['POST'])
@jwt_required()
def create_payment(application_id):
    user_id = int(get_jwt_identity())
    app = Application.query.get(application_id)
    
    if not app or app.user_id != user_id:
        return jsonify({"message": "Application not found"}), 404

    data = request.get_json()
    if not data:
        return jsonify({"message": "Invalid request"}), 400

    amount = data.get('amount')
    payment_mode = data.get('payment_mode')
    reference_no = data.get('reference_no')

    if not amount or float(amount) <= 0:
        return jsonify({"message": "Amount must be greater than 0"}), 400

    if not payment_mode or payment_mode not in ALLOWED_PAYMENT_MODES:
        return jsonify({"message": "Invalid payment mode"}), 400

    if not reference_no or not reference_no.strip():
        return jsonify({"message": "Reference number is required"}), 400

    payment = Payment(
        application_id=application_id,
        amount=amount,
        payment_mode=payment_mode,
        reference_no=reference_no.strip(),
        status='pending',
        receipt_no=None
    )
    db.session.add(payment)
    db.session.commit()

    return jsonify({
        "message": "Payment record submitted successfully",
        "payment": {
            "id": payment.id,
            "amount": float(payment.amount),
            "payment_mode": payment.payment_mode,
            "reference_no": payment.reference_no,
            "status": payment.status,
            "receipt_no": payment.receipt_no
        }
    }), 201

@payments_bp.route('/application/<int:application_id>', methods=['GET'])
@jwt_required()
def get_own_payments(application_id):
    user_id = int(get_jwt_identity())
    app = Application.query.get(application_id)
    
    if not app or app.user_id != user_id:
        return jsonify({"message": "Application not found"}), 404

    payments = Payment.query.filter_by(application_id=application_id).all()
    
    return jsonify({
        "payments": [{
            "id": p.id,
            "amount": float(p.amount),
            "payment_mode": p.payment_mode,
            "reference_no": p.reference_no,
            "status": p.status,
            "receipt_no": p.receipt_no,
            "paid_at": p.paid_at.isoformat() if p.paid_at else None,
            "created_at": p.created_at.isoformat() if p.created_at else None
        } for p in payments]
    }), 200

@payments_bp.route('/admin/application/<int:application_id>', methods=['GET'])
@jwt_required()
@role_required('admin')
def admin_get_payments(application_id):
    payments = Payment.query.filter_by(application_id=application_id).all()
    
    return jsonify({
        "payments": [{
            "id": p.id,
            "amount": float(p.amount),
            "payment_mode": p.payment_mode,
            "reference_no": p.reference_no,
            "status": p.status,
            "receipt_no": p.receipt_no,
            "paid_at": p.paid_at.isoformat() if p.paid_at else None,
            "created_at": p.created_at.isoformat() if p.created_at else None
        } for p in payments]
    }), 200

@payments_bp.route('/<int:payment_id>/confirm', methods=['POST'])
@jwt_required()
@role_required('admin')
def confirm_payment(payment_id):
    admin_id = int(get_jwt_identity())
    payment = Payment.query.get(payment_id)
    
    if not payment:
        return jsonify({"message": "Payment not found"}), 404

    if payment.status == 'paid':
        return jsonify({"message": "Payment is already confirmed"}), 400

    payment.status = 'paid'
    payment.confirmed_by = admin_id
    payment.paid_at = datetime.now(timezone.utc)
    
    # Generate receipt NO: RECEIPT-YYYY-XXXXX
    # For high concurrency, locking would be needed, here we take max + 1
    count = Payment.query.filter(
        Payment.receipt_no.isnot(None),
        Payment.receipt_no.like(f"RECEIPT-{payment.application.haj_year}-%")
    ).count()
    
    payment.receipt_no = f"RECEIPT-{payment.application.haj_year}-{count + 1:05d}"

    audit = AuditLog(
        user_id=admin_id,
        action="payment_confirmed",
        entity="payment",
        entity_id=payment.id
    )
    db.session.add(audit)

    notif = Notification(
        user_id=payment.application.user_id,
        title="Payment Confirmed",
        message=f"Your payment has been confirmed. Receipt No: {payment.receipt_no}"
    )
    db.session.add(notif)
    
    db.session.commit()

    return jsonify({
        "message": "Payment confirmed successfully",
        "payment": {
            "id": payment.id,
            "status": payment.status,
            "receipt_no": payment.receipt_no,
            "paid_at": payment.paid_at.isoformat()
        }
    }), 200
