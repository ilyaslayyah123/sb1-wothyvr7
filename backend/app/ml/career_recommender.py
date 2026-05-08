from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

class CareerRecommender:
    def __init__(self):
        self.vectorizer = TfidfVectorizer(stop_words='english')

    def recommend(self, interests, skills, gpa, goals, careers):
        if not careers:
            return []

        user_profile = ' '.join(interests) + ' ' + ' '.join(skills) + ' ' + goals
        career_texts = []
        for c in careers:
            career_text = c.get('title', '') + ' ' + c.get('description', '') + ' ' + ' '.join(c.get('required_skills', []))
            career_texts.append(career_text)

        all_texts = [user_profile] + career_texts
        tfidf_matrix = self.vectorizer.fit_transform(all_texts)

        user_vector = tfidf_matrix[0:1]
        career_vectors = tfidf_matrix[1:]

        similarities = cosine_similarity(user_vector, career_vectors)[0]

        gpa_normalized = min(gpa / 4.0, 1.0)

        results = []
        for i, career in enumerate(careers):
            interest_skill_score = similarities[i]
            weighted_score = (interest_skill_score * 0.80) + (gpa_normalized * 0.10) + (0.10 if goals else 0)
            results.append({
                **career,
                'match_score': round(weighted_score * 100, 1),
            })

        results.sort(key=lambda x: x['match_score'], reverse=True)
        return results[:10]
