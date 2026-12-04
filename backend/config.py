import os
from dotenv import load_dotenv

load_dotenv()

BASE_DIR = os.path.abspath(os.path.dirname(__file__))
IS_VERCEL = bool(os.environ.get('VERCEL'))


def _get_database_uri():
    db_url = os.environ.get('DATABASE_URL')
    if db_url:
        # Normalize legacy postgres:// scheme for SQLAlchemy 2.x compatibility
        if db_url.startswith('postgres://'):
            db_url = db_url.replace('postgres://', 'postgresql://', 1)
        return db_url
    if IS_VERCEL:
        # Vercel's bundle directory is read-only; use /tmp when no external DB is configured
        return 'sqlite:////tmp/haj_yatri.db'
    return 'sqlite:///haj_yatri.db'


class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY', 'dev-secret-key')
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'dev-jwt-secret')
    SQLALCHEMY_DATABASE_URI = _get_database_uri()
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    UPLOAD_FOLDER = os.environ.get(
        'UPLOAD_FOLDER',
        '/tmp/uploads' if IS_VERCEL else os.path.join(BASE_DIR, 'uploads'),
    )
    MAX_CONTENT_LENGTH = int(os.environ.get('MAX_CONTENT_LENGTH', 10 * 1024 * 1024))
    AUTO_SEED_DEMO = os.environ.get('AUTO_SEED_DEMO', 'true').lower() != 'false'
