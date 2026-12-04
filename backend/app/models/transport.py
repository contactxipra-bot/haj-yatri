from app.extensions import db

class Transport(db.Model):
    __tablename__ = 'transport'

    id = db.Column(db.Integer, primary_key=True)
    application_id = db.Column(db.Integer, db.ForeignKey('applications.id'), nullable=False, unique=True)
    mode = db.Column(db.String(50), nullable=False) # flight, bus
    carrier_name = db.Column(db.String(100), nullable=False)
    pnr_no = db.Column(db.String(50), nullable=True)
    from_location = db.Column(db.String(100), nullable=False)
    to_location = db.Column(db.String(100), nullable=False)
    departure_datetime = db.Column(db.DateTime, nullable=False)

    # Relationships
    application = db.relationship('Application', back_populates='transport')
