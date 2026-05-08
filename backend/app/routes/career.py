from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.models import Career
from app.ml.career_recommender import CareerRecommender

career_bp = Blueprint('career', __name__)
recommender = CareerRecommender()

@career_bp.route('/recommend', methods=['POST'])
@jwt_required()
def recommend():
    user_id = get_jwt_identity()
    data = request.get_json()
    interests = data.get('interests', [])
    skills = data.get('skills', [])
    gpa = data.get('gpa', 0)
    goals = data.get('goals', '')

    careers = Career.query.all()
    career_list = [c.to_dict() for c in careers]
    recommendations = recommender.recommend(interests, skills, gpa, goals, career_list)

    return jsonify({'recommendations': recommendations}), 200

@career_bp.route('', methods=['GET'])
def get_careers():
    careers = Career.query.all()
    return jsonify({'careers': [c.to_dict() for c in careers]}), 200

@career_bp.route('/<int:career_id>', methods=['GET'])
def get_career(career_id):
    career = Career.query.get(career_id)
    if not career:
        return jsonify({'error': 'Career not found'}), 404
    return jsonify({'career': career.to_dict()}), 200
