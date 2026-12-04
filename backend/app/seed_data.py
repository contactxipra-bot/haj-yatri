from datetime import date
import bcrypt
from sqlalchemy.exc import IntegrityError
from app.extensions import db
from app.models import User, PilgrimProfile


def hash_password(password):
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')


def seed_initial_data():
    """Ensure initial admin and demo pilgrim users exist when database is empty."""
    if User.query.first() is not None:
        return False

    try:
        admin = User(
            name='Haj Committee Admin',
            email='admin@hajportal.local',
            phone='9999999999',
            password_hash=hash_password('Admin@123'),
            role='admin',
        )
        db.session.add(admin)

        pilgrims_data = [
            {
                'name': 'Rahul Patel',
                'email': 'rahul@hajportal.local',
                'phone': '9999999991',
                'password': 'Pilgrim@123',
                'profile': {
                    'dob': date(1980, 5, 15),
                    'gender': 'Male',
                    'city': 'Ahmedabad',
                    'state': 'Gujarat',
                },
            },
            {
                'name': 'Amit Shah',
                'email': 'amit@hajportal.local',
                'phone': '9999999992',
                'password': 'Pilgrim@123',
                'profile': {
                    'dob': date(1975, 8, 20),
                    'gender': 'Male',
                    'city': 'Mumbai',
                    'state': 'Maharashtra',
                },
            },
            {
                'name': 'Sameer Khan',
                'email': 'sameer@hajportal.local',
                'phone': '9999999993',
                'password': 'Pilgrim@123',
                'profile': {
                    'dob': date(1990, 12, 10),
                    'gender': 'Male',
                    'city': 'Delhi',
                    'state': 'Delhi',
                },
            },
        ]

        for data in pilgrims_data:
            user = User(
                name=data['name'],
                email=data['email'],
                phone=data['phone'],
                password_hash=hash_password(data['password']),
                role='pilgrim',
            )
            db.session.add(user)
            db.session.flush()

            profile = PilgrimProfile(
                user_id=user.id,
                dob=data['profile']['dob'],
                gender=data['profile']['gender'],
                city=data['profile']['city'],
                state=data['profile']['state'],
            )
            db.session.add(profile)

        db.session.commit()
        return True
    except IntegrityError:
        # Concurrent cold start already seeded the database
        db.session.rollback()
        return False
