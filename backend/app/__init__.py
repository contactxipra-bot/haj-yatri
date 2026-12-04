from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from config import Config
from app.extensions import db

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Enable CORS
    CORS(app)

    # Initialize extensions
    db.init_app(app)
    jwt = JWTManager(app)

    from app.api.health import health_bp
    from app.api.auth import auth_bp
    from app.api.profile import profile_bp
    from app.api.applications import applications_bp
    from app.api.documents import documents_bp
    from app.api.payments import payments_bp
    from app.api.admin_applications import admin_applications_bp
    from app.api.accommodation import accommodation_bp
    from app.api.transport import transport_bp
    from app.api.notifications import notifications_bp
    from app.api.admin_dashboard import admin_dashboard_bp
    from app.api.admin_reports import admin_reports_bp
    from app.api.admin_audit_logs import admin_audit_bp
    from app.api.journey import journey_bp

    app.register_blueprint(health_bp, url_prefix='/api')
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(profile_bp, url_prefix='/api/profile')
    app.register_blueprint(applications_bp, url_prefix='/api/applications')
    app.register_blueprint(documents_bp, url_prefix='/api/documents')
    app.register_blueprint(payments_bp, url_prefix='/api/payments')
    app.register_blueprint(admin_applications_bp, url_prefix='/api/admin/applications')
    app.register_blueprint(accommodation_bp, url_prefix='/api/accommodation')
    app.register_blueprint(transport_bp, url_prefix='/api/transport')
    app.register_blueprint(notifications_bp, url_prefix='/api/notifications')
    app.register_blueprint(admin_dashboard_bp, url_prefix='/api/admin/dashboard')
    app.register_blueprint(admin_reports_bp, url_prefix='/api/admin/reports')
    app.register_blueprint(admin_audit_bp, url_prefix='/api/admin/audit-logs')
    app.register_blueprint(journey_bp, url_prefix='/api/journey')

    from flask import jsonify
    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({"message": "An internal server error occurred"}), 500

    with app.app_context():
        import importlib
        importlib.import_module('app.models')
        db.create_all()
        if app.config.get('AUTO_SEED_DEMO', True):
            from app.seed_data import seed_initial_data
            seed_initial_data()

    return app

