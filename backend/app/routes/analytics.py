from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.models import Analytic, QuizAttempt
from app.ml.performance_analyzer import PerformanceAnalyzer

analytics_bp = Blueprint('analytics', __name__)
analyzer = PerformanceAnalyzer()

@analytics_bp.route('', methods=['GET'])
@jwt_required()
def get_analytics():
    user_id = get_jwt_identity()
    analytics = Analytic.query.filter_by(user_id=user_id).order_by(Analytic.recorded_at.desc()).all()
    return jsonify({'analytics': [a.to_dict() for a in analytics]}), 200

@analytics_bp.route('/summary', methods=['GET'])
@jwt_required()
def summary():
    user_id = get_jwt_identity()
    attempts = QuizAttempt.query.filter_by(user_id=user_id).all()
    analytics = Analytic.query.filter_by(user_id=user_id).all()

    quiz_scores = [a.score for a in attempts]
    study_hours = [a.value for a in analytics if a.metric_type == 'study_hours']

    insights = analyzer.analyze(quiz_scores, study_hours)

    return jsonify({
        'total_quizzes': len(attempts),
        'average_score': sum(quiz_scores) / len(quiz_scores) if quiz_scores else 0,
        'total_study_hours': sum(study_hours),
        'insights': insights,
    }), 200

@analytics_bp.route('', methods=['POST'])
@jwt_required()
def create():
    user_id = get_jwt_identity()
    data = request.get_json()
    analytic = Analytic(
        user_id=user_id,
        metric_type=data.get('metric_type'),
        value=data.get('value', 0),
    )
    db.session.add(analytic)
    db.session.commit()
    return jsonify({'analytic': analytic.to_dict()}), 201
