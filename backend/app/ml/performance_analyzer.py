class PerformanceAnalyzer:
    def analyze(self, quiz_scores, study_hours):
        insights = []

        if quiz_scores:
            avg_score = sum(quiz_scores) / len(quiz_scores)
            if avg_score >= 80:
                insights.append('Excellent quiz performance! Keep up the great work.')
            elif avg_score >= 60:
                insights.append('Good progress! Focus on weaker topics to improve further.')
            else:
                insights.append('Consider reviewing foundational concepts and increasing study time.')

            if len(quiz_scores) >= 2:
                trend = quiz_scores[-1] - quiz_scores[0]
                if trend > 10:
                    insights.append('Your scores are improving significantly over time.')
                elif trend < -10:
                    insights.append('Your scores have been declining. Consider adjusting your study approach.')

        if study_hours:
            total_hours = sum(study_hours)
            avg_hours = total_hours / len(study_hours) if study_hours else 0
            if avg_hours < 2:
                insights.append('Try to increase your daily study time for better results.')
            elif avg_hours >= 6:
                insights.append('Great study dedication! Make sure to take breaks to avoid burnout.')

        if not insights:
            insights.append('Start taking quizzes and logging study hours to get personalized insights.')

        productivity_score = self._calculate_productivity(quiz_scores, study_hours)
        return {
            'insights': insights,
            'productivity_score': productivity_score,
        }

    def _calculate_productivity(self, quiz_scores, study_hours):
        score_factor = min(sum(quiz_scores) / len(quiz_scores) / 100, 1) if quiz_scores else 0
        hours_factor = min(sum(study_hours) / 40, 1) if study_hours else 0
        return round((score_factor * 0.6 + hours_factor * 0.4) * 100, 1)
