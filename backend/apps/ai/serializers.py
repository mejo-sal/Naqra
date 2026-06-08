from rest_framework import serializers
from .models import SentimentComment, ChatHistory

class SentimentCommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = SentimentComment
        fields = '__all__'

class ChatHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatHistory
        fields = '__all__'
