from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.models import Reminder
from datetime import datetime

reminders_bp = Blueprint('reminders', __name__)

@reminders_bp.route('', methods=['GET'])
@jwt_required()
def list_reminders():
    user_id = get_jwt_identity()
    reminders = Reminder.query.filter_by(user_id=user_id).order_by(Reminder.due_date).all()
    return jsonify({'reminders': [r.to_dict() for r in reminders]}), 200

@reminders_bp.route('', methods=['POST'])
@jwt_required()
def create():
    user_id = get_jwt_identity()
    data = request.get_json()
    due_date = data.get('due_date')
    reminder = Reminder(
        user_id=user_id,
        title=data.get('title', ''),
        description=data.get('description', ''),
        due_date=datetime.fromisoformat(due_date) if due_date else None,
    )
    db.session.add(reminder)
    db.session.commit()
    return jsonify({'reminder': reminder.to_dict()}), 201

@reminders_bp.route('/<int:reminder_id>', methods=['PUT'])
@jwt_required()
def update(reminder_id):
    user_id = get_jwt_identity()
    reminder = Reminder.query.filter_by(id=reminder_id, user_id=user_id).first()
    if not reminder:
        return jsonify({'error': 'Reminder not found'}), 404

    data = request.get_json()
    if 'title' in data:
        reminder.title = data['title']
    if 'completed' in data:
        reminder.completed = data['completed']
    if 'due_date' in data:
        reminder.due_date = datetime.fromisoformat(data['due_date'])
    db.session.commit()
    return jsonify({'reminder': reminder.to_dict()}), 200

@reminders_bp.route('/<int:reminder_id>', methods=['DELETE'])
@jwt_required()
def delete(reminder_id):
    user_id = get_jwt_identity()
    reminder = Reminder.query.filter_by(id=reminder_id, user_id=user_id).first()
    if not reminder:
        return jsonify({'error': 'Reminder not found'}), 404
    db.session.delete(reminder)
    db.session.commit()
    return jsonify({'message': 'Reminder deleted'}), 200
