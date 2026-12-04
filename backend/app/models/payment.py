from datetime import datetime, timezone
from app.extensions import db

class Payment(db.Model):
    __tablename__ = 'payments'

    id = db.Column(db.Integer, primary_key=True)
    application_id = db.Column(db.Integer, db.ForeignKey('applications.id'), nullable=False)
    amount = db.Column(db.Numeric(10, 2), nullable=False)
    payment_mode = db.Column(db.String(50), nullable=False) # NEFT, Cheque, DD, Cash
    reference_no = db.Column(db.String(100), nullable=False)
    status = db.Column(db.String(20), nullable=False, default='pending') # pending, paid, failed
    receipt_no = db.Column(db.String(100), unique=True, nullable=True)
    confirmed_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))
    paid_at = db.Column(db.DateTime, nullable=True)

    # Relationships
    application = db.relationship('Application', back_populates='payments')
    confirmer = db.relationship('User', back_populates='confirmed_payments', foreign_keys=[confirmed_by])
