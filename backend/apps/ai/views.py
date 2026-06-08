from rest_framework import viewsets, views
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated

from .models import SentimentComment, ChatHistory
from .serializers import SentimentCommentSerializer, ChatHistorySerializer
from .services.chatbot import MockChatbotService
from .services.cv_analyzer import MockCVAnalyzerService

class ChatViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = ChatHistorySerializer
    
    def get_queryset(self):
        return ChatHistory.objects.filter(user=self.request.user)

    def create(self, request, *args, **kwargs):
        query = request.data.get('query')
        if not query:
            return Response({'error': 'Query is required'}, status=400)
            
        # Save user message
        user_msg = ChatHistory.objects.create(
            user=request.user,
            role='user',
            content=query
        )
        
        # Process with chatbot service
        chatbot = MockChatbotService()
        history = list(self.get_queryset().values('role', 'content'))
        answer, confidence = chatbot.process_query(request.user, query, history)
        
        # Save assistant message
        assistant_msg = ChatHistory.objects.create(
            user=request.user,
            role='assistant',
            content=answer
        )
        
        return Response({
            'answer': answer,
            'confidence': confidence,
            'history': self.get_queryset().values('role', 'content')
        })

class SentimentView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        company = request.user.company
        comments = SentimentComment.objects.filter(company=company)
        serializer = SentimentCommentSerializer(comments, many=True)
        return Response(serializer.data)

class SentimentStatsView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        company = request.user.company
        comments = SentimentComment.objects.filter(company=company)
        
        total = comments.count()
        positive = comments.filter(sentiment='positive').count()
        neutral = comments.filter(sentiment='neutral').count()
        negative = comments.filter(sentiment='negative').count()
        
        return Response({
            'total': total,
            'positive': positive,
            'neutral': neutral,
            'negative': negative,
            'pieData': [
                {'name': 'Positive', 'value': positive},
                {'name': 'Neutral', 'value': neutral},
                {'name': 'Negative', 'value': negative},
            ]
        })

class RecruitmentAnalyzeView(views.APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        job_position = request.data.get('job_position')
        criteria = request.data.get('criteria', {})
        top_n = request.data.get('top_n', 5)
        
        analyzer = MockCVAnalyzerService()
        results = analyzer.analyze_candidates(job_position, criteria, top_n)
        
        return Response({'candidates': results})
