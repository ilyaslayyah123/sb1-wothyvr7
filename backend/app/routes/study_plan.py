from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.models import StudyPlan
from app.ml.study_optimizer import StudyOptimizer

study_plan_bp = Blueprint('study_plan', __name__)
optimizer = StudyOptimizer()

@study_plan_bp.route('', methods=['POST'])
@jwt_required()
def create():
    user_id = get_jwt_identity()
    data = request.get_json()
    subject = data.get('subject', '')
    hours_per_day = data.get('hours_per_day', 4)
    learning_style = data.get('learning_style', 'visual')

    schedule = optimizer.optimize(subject, hours_per_day, learning_style)

    plan = StudyPlan(
        user_id=user_id,
        title=f"{subject} Study Plan",
        subject=subject,
        schedule=json.dumps(schedule) if isinstance(schedule, dict) else str(schedule),
    )
    db.session.add(plan)
    db.session.commit()

    return jsonify({'plan': plan.to_dict(), 'schedule': schedule}), 201

@study_plan_bp.route('', methods=['GET'])
@jwt_required()
def list_plans():
    user_id = get_jwt_identity()
    plans = StudyPlan.query.filter_by(user_id=user_id).order_by(StudyPlan.created_at.desc()).all()
    return jsonify({'plans': [p.to_dict() for p in plans]}), 200

@study_plan_bp.route('/<int:plan_id>', methods=['PUT'])
@jwt_required()
def update(plan_id):
    user_id = get_jwt_identity()
    plan = StudyPlan.query.filter_by(id=plan_id, user_id=user_id).first()
    if not plan:
        return jsonify({'error': 'Plan not found'}), 404

    data = request.get_json()
    if 'title' in data:
        plan.title = data['title']
    if 'schedule' in data:
        plan.schedule = data['schedule']
    db.session.commit()

    return jsonify({'plan': plan.to_dict()}), 200

@study_plan_bp.route('/<int:plan_id>', methods=['DELETE'])
@jwt_required()
def delete(plan_id):
    user_id = get_jwt_identity()
    plan = StudyPlan.query.filter_by(id=plan_id, user_id=user_id).first()
    if not plan:
        return jsonify({'error': 'Plan not found'}), 404

    db.session.delete(plan)
    db.session.commit()
    return jsonify({'message': 'Plan deleted'}), 200

import json
