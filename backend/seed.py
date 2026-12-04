from app import create_app
from app.extensions import db
from app.seed_data import seed_initial_data

app = create_app()


def seed_database():
    with app.app_context():
        db.create_all()
        seeded = seed_initial_data()
        if seeded:
            print("Database seeded successfully!")
        else:
            print("Database already contains users.")


if __name__ == '__main__':
    seed_database()
