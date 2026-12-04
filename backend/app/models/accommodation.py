from app.extensions import db

class Accommodation(db.Model):
    __tablename__ = 'accommodation'

    id = db.Column(db.Integer, primary_key=True)
    application_id = db.Column(db.Integer, db.ForeignKey('applications.id'), nullable=False, unique=True)
    building_name = db.Column(db.String(255), nullable=False)
    room_no = db.Column(db.String(50), nullable=False)
    city = db.Column(db.String(100), nullable=False)
    check_in_date = db.Column(db.Date, nullable=False)
    check_out_date = db.Column(db.Date, nullable=False)

    # Relationships
    application = db.relationship('Application', back_populates='accommodation')
