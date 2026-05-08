import json
import os

class QuizGenerator:
    def __init__(self):
        self.question_bank = self._load_questions()

    def _load_questions(self):
        data_path = os.path.join(os.path.dirname(__file__), '..', '..', 'data', 'question_bank.json')
        try:
            with open(data_path, 'r') as f:
                return json.load(f)
        except (FileNotFoundError, json.JSONDecodeError):
            return self._default_questions()

    def _default_questions(self):
        return {
            'programming': [
                {
                    'question': 'What is the time complexity of binary search?',
                    'options': {'a': 'O(n)', 'b': 'O(log n)', 'c': 'O(n^2)', 'd': 'O(1)'},
                    'correct': 'b',
                    'explanation': 'Binary search divides the search space in half each time, giving O(log n) complexity.',
                    'difficulty': 'medium',
                },
                {
                    'question': 'Which data structure uses FIFO principle?',
                    'options': {'a': 'Stack', 'b': 'Queue', 'c': 'Tree', 'd': 'Graph'},
                    'correct': 'b',
                    'explanation': 'Queue follows First In First Out (FIFO) principle.',
                    'difficulty': 'easy',
                },
            ],
            'data_science': [
                {
                    'question': 'What does PCA stand for in machine learning?',
                    'options': {'a': 'Primary Component Analysis', 'b': 'Principal Component Analysis', 'c': 'Partial Component Analysis', 'd': 'Predictive Component Analysis'},
                    'correct': 'b',
                    'explanation': 'PCA stands for Principal Component Analysis, a dimensionality reduction technique.',
                    'difficulty': 'easy',
                },
            ],
            'web_development': [
                {
                    'question': 'What does REST stand for?',
                    'options': {'a': 'Representational State Transfer', 'b': 'Remote Execution Service Transfer', 'c': 'Resource Entity State Transfer', 'd': 'Relational Entity State Transfer'},
                    'correct': 'a',
                    'explanation': 'REST stands for Representational State Transfer.',
                    'difficulty': 'easy',
                },
            ],
            'general': [
                {
                    'question': 'What is the capital of France?',
                    'options': {'a': 'London', 'b': 'Berlin', 'c': 'Paris', 'd': 'Madrid'},
                    'correct': 'c',
                    'explanation': 'Paris is the capital of France.',
                    'difficulty': 'easy',
                },
            ],
        }

    def generate(self, topic, num_questions=5, difficulty='medium'):
        topic_key = topic.lower().replace(' ', '_')
        questions = self.question_bank.get(topic_key, self.question_bank.get('general', []))

        if difficulty != 'all':
            filtered = [q for q in questions if q.get('difficulty') == difficulty]
            if filtered:
                questions = filtered

        return questions[:num_questions]

    def predict_difficulty(self, score):
        if score < 50:
            return 'easy'
        elif score < 75:
            return 'medium'
        else:
            return 'hard'
