from flask import Blueprint, jsonify, request
from app.models.models import Resource

resources_bp = Blueprint('resources', __name__)

@resources_bp.route('', methods=['GET'])
def list_resources():
    category = request.args.get('category')
    resource_type = request.args.get('type')
    search = request.args.get('search')

    query = Resource.query
    if category:
        query = query.filter_by(category=category)
    if resource_type:
        query = query.filter_by(resource_type=resource_type)
    if search:
        query = query.filter(Resource.title.ilike(f'%{search}%'))

    resources = query.all()
    return jsonify({'resources': [r.to_dict() for r in resources]}), 200

@resources_bp.route('/<int:resource_id>', methods=['GET'])
def get_resource(resource_id):
    resource = Resource.query.get(resource_id)
    if not resource:
        return jsonify({'error': 'Resource not found'}), 404
    return jsonify({'resource': resource.to_dict()}), 200
