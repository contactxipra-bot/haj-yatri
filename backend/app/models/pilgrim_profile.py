from app.extensions import db

class PilgrimProfile(db.Model):
    __tablename__ = 'pilgrim_profile'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, unique=True)
    
    dob = db.Column(db.Date, nullable=True)
    gender = db.Column(db.String(10), nullable=True)
    address = db.Column(db.String(255), nullable=True)
    city = db.Column(db.String(100), nullable=True)
    state = db.Column(db.String(100), nullable=True)
    pincode = db.Column(db.String(20), nullable=True)
    passport_no = db.Column(db.String(50), nullable=True)
    passport_expiry = db.Column(db.Date, nullable=True)
    aadhaar_no = db.Column(db.String(20), nullable=True)
    emergency_contact_name = db.Column(db.String(100), nullable=True)
    emergency_contact_phone = db.Column(db.String(20), nullable=True)

    # Relationships
    user = db.relationship('User', back_populates='pilgrim_profile')

    def is_complete(self):
        required = [self.dob, self.gender, self.address, self.city, self.state, self.pincode, self.passport_no, self.passport_expiry, self.aadhaar_no, self.emergency_contact_name, self.emergency_contact_phone]
        return all(field is not None and str(field).strip() != '' for field in required)
