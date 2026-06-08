from django.db import models
from django.utils.translation import gettext_lazy as _
import uuid
from apps.users.models import NaqrahUser, Company

class SentimentComment(models.Model):
    SENTIMENT_CHOICES = [
        ('positive', 'Positive'),
        ('neutral', 'Neutral'),
        ('negative', 'Negative'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    text = models.TextField()
    sentiment = models.CharField(max_length=20, choices=SENTIMENT_CHOICES)
    score = models.FloatField(default=0) # -1.0 to +1.0
    rating = models.IntegerField() # 1-5 stars
    tags = models.JSONField(default=list)
    date = models.DateField()
    company = models.ForeignKey(Company, on_delete=models.CASCADE, null=True, blank=True)

    class Meta:
        db_table = 'ai_sentiment_comments'
        ordering = ['-date']

    def __str__(self):
        return f"{self.name} - {self.sentiment}"

class ChatHistory(models.Model):
    ROLE_CHOICES = [
        ('user', 'User'),
        ('assistant', 'Assistant'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(NaqrahUser, on_delete=models.CASCADE, related_name='chat_history')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'ai_chat_history'
        ordering = ['created_at']

    def __str__(self):
        return f"{self.user.email} - {self.role}"
