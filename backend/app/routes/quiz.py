import json
import os
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.models import Quiz, QuizQuestion, QuizAttempt
from app.ml.quiz_generator import QuizGenerator

quiz_bp = Blueprint('quiz', __name__)
generator = QuizGenerator()

@quiz_bp.route('/generate', methods=['POST'])
@jwt_required()
def generate():
    user_id = get_jwt_identity()
    data = request.get_json()
    topic = data.get('topic', 'general')
    num_questions = data.get('num_questions', 5)
    difficulty = data.get('difficulty', 'medium')

    questions = generator.generate(topic, num_questions, difficulty)

    quiz = Quiz(user_id=user_id, topic=topic, difficulty=difficulty)
    db.session.add(quiz)
    db.session.commit()

    for q in questions:
        question = QuizQuestion(
            quiz_id=quiz.id,
            question_text=q['question'],
            option_a=q.get('options', {}).get('a', ''),
            option_b=q.get('options', {}).get('b', ''),
            option_c=q.get('options', {}).get('c', ''),
            option_d=q.get('options', {}).get('d', ''),
            correct_answer=q.get('correct', 'a'),
            explanation=q.get('explanation', ''),
        )
        db.session.add(question)

    db.session.commit()
    return jsonify({'quiz_id': quiz.id, 'questions': questions}), 201

@quiz_bp.route('/submit', methods=['POST'])
@jwt_required()
def submit():
    user_id = get_jwt_identity()
    data = request.get_json()
    quiz_id = data.get('quiz_id')
    answers = data.get('answers', {})

    questions = QuizQuestion.query.filter_by(quiz_id=quiz_id).all()
    correct = 0
    for q in questions:
        if answers.get(str(q.id)) == q.correct_answer:
            correct += 1

    score = (correct / len(questions)) * 100 if questions else 0
    attempt = QuizAttempt(
        user_id=user_id,
        quiz_id=quiz_id,
        score=score,
        total_questions=len(questions),
    )
    db.session.add(attempt)
    db.session.commit()

    predicted_difficulty = generator.predict_difficulty(score)

    return jsonify({
        'score': score,
        'correct': correct,
        'total': len(questions),
        'predicted_difficulty': predicted_difficulty,
    }), 200

@quiz_bp.route('/attempts', methods=['GET'])
@jwt_required()
def attempts():
    user_id = get_jwt_identity()
    attempts = QuizAttempt.query.filter_by(user_id=user_id).order_by(QuizAttempt.completed_at.desc()).all()
    return jsonify({'attempts': [a.to_dict() for a in attempts]}), 200
