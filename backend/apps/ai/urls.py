from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ChatViewSet, SentimentView, SentimentStatsView, RecruitmentAnalyzeView

router = DefaultRouter()
router.register(r'chat', ChatViewSet, basename='chat')

urlpatterns = [
    path('sentiment/', SentimentView.as_view(), name='ai-sentiment'),
    path('sentiment/stats/', SentimentStatsView.as_view(), name='ai-sentiment-stats'),
    path('recruitment/analyze/', RecruitmentAnalyzeView.as_view(), name='ai-recruitment-analyze'),
    
    path('', include(router.urls)),
]
