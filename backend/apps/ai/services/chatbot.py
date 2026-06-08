import random

class MockChatbotService:
    def process_query(self, user, query, history):
        # We can eventually add LLM calls here (OpenAI, Gemini)
        
        lower_query = query.lower()
        
        if "leave" in lower_query:
            return "You have 3 pending leave requests waiting for your approval in the HR module.", 0.95
        elif "stock" in lower_query or "inventory" in lower_query:
            return "There are 15 items low on stock. I recommend checking the Warehouse module.", 0.88
        elif "revenue" in lower_query or "profit" in lower_query:
            return "Your net profit for this month is up by 12%. I can show you the financial reports if you'd like.", 0.92
        elif "applicant" in lower_query or "hire" in lower_query:
            return "We have received 45 new applications for the Software Engineer position this week.", 0.90
        
        responses = [
            "I'm looking into that for you.",
            "Based on the current data, everything seems to be running smoothly.",
            "Could you specify which module you are asking about?",
            "I can generate a detailed report for that if you'd like."
        ]
        
        return random.choice(responses), 0.5
