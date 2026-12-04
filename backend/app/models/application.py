from datetime import datetime, timezone
from app.extensions import db

class Application(db.Model):
    __tablename__ = 'applications'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    application_no = db.Column(db.String(50), unique=True, nullable=True)
    haj_year = db.Column(db.Integer, nullable=False)
    category = db.Column(db.String(50), nullable=True) # Azizia / Green
    embarkation_point = db.Column(db.String(100), nullable=True)
    companions_count = db.Column(db.Integer, default=0)
    status = db.Column(db.String(20), nullable=False, default='draft') # draft, submitted, under_review, approved, rejected
    remarks = db.Column(db.Text, nullable=True)
    submitted_at = db.Column(db.DateTime, nullable=True)
    created_at = db.Column(db.DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))

    # Relationships
    user = db.relationship('User', back_populates='applications')
    documents = db.relationship('Document', back_populates='application', cascade='all, delete-orphan')
    payments = db.relationship('Payment', back_populates='application', cascade='all, delete-orphan')
    accommodation = db.relationship('Accommodation', back_populates='application', uselist=False, cascade='all, delete-orphan')
    transport = db.relationship('Transport', back_populates='application', uselist=False, cascade='all, delete-orphan')
