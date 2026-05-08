from flask import Flask
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from config import DevelopmentConfig

db = SQLAlchemy()
jwt = JWTManager()

def create_app(config_class=DevelopmentConfig):
    app = Flask(__name__)
    app.config.from_object(config_class)

    CORS(app, resources={r"/api/*": {"origins": "*"}})
    db.init_app(app)
    jwt.init_app(app)

    from app.routes.auth import auth_bp
    from app.routes.career import career_bp
    from app.routes.quiz import quiz_bp
    from app.routes.study_plan import study_plan_bp
    from app.routes.resources import resources_bp
    from app.routes.analytics import analytics_bp
    from app.routes.reminders import reminders_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(career_bp, url_prefix='/api/career')
    app.register_blueprint(quiz_bp, url_prefix='/api/quiz')
    app.register_blueprint(study_plan_bp, url_prefix='/api/study-plan')
    app.register_blueprint(resources_bp, url_prefix='/api/resources')
    app.register_blueprint(analytics_bp, url_prefix='/api/analytics')
    app.register_blueprint(reminders_bp, url_prefix='/api/reminders')

    with app.app_context():
        db.create_all()

    return app
