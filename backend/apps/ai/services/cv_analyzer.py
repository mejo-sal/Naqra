import random
from apps.hr.models import JobApplication

class MockCVAnalyzerService:
    def analyze_candidates(self, job_position, criteria, top_n):
        # Placeholder for real AI analysis using OpenAI/Gemini
        # Finds applications matching criteria and scores them
        
        applications = JobApplication.objects.filter(status='pending')
        
        results = []
        for app in applications:
            score = random.randint(50, 98)
            app.match_score = score
            app.save()
            
            results.append({
                'id': app.id,
                'name': app.name,
                'score': score,
                'matchDetails': [
                    f"Matches {criteria.get('min_experience', 0)}+ years experience",
                    "Strong background in requested skills",
                    "Cultural fit based on CV language"
                ],
                'missingSkills': ["React Native", "Docker"] if score < 80 else []
            })
            
        # Sort and get top N
        results.sort(key=lambda x: x['score'], reverse=True)
        return results[:top_n]
