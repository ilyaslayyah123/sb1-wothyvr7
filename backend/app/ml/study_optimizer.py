class StudyOptimizer:
    def optimize(self, subject, hours_per_day=4, learning_style='visual'):
        days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        schedule = {}

        activities = self._get_activities(subject, learning_style)

        for i, day in enumerate(days):
            day_schedule = []
            remaining_hours = hours_per_day
            for activity in activities:
                if remaining_hours <= 0:
                    break
                duration = min(activity['duration'], remaining_hours)
                day_schedule.append({
                    'activity': activity['name'],
                    'duration': f'{duration}h',
                    'type': activity['type'],
                })
                remaining_hours -= duration

            if i % 2 == 1 and day_schedule:
                day_schedule.append({'activity': 'Review & Practice', 'duration': '1h', 'type': 'practice'})

            schedule[day] = day_schedule

        return schedule

    def _get_activities(self, subject, learning_style):
        base_activities = [
            {'name': f'{subject} Theory', 'duration': 2, 'type': 'theory'},
            {'name': f'{subject} Practice', 'duration': 1, 'type': 'practice'},
            {'name': 'Note Taking', 'duration': 1, 'type': 'review'},
        ]

        style_additions = {
            'visual': [{'name': 'Watch Video Lectures', 'duration': 1, 'type': 'media'}],
            'auditory': [{'name': 'Listen to Podcasts', 'duration': 1, 'type': 'media'}],
            'kinesthetic': [{'name': 'Hands-on Projects', 'duration': 1, 'type': 'practice'}],
            'reading': [{'name': 'Read Textbooks', 'duration': 1, 'type': 'theory'}],
        }

        return base_activities + style_additions.get(learning_style, [])
