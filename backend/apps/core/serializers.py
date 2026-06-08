from rest_framework import serializers
from .models import Notification

class NotificationSerializer(serializers.ModelSerializer):
    time = serializers.SerializerMethodField()

    class Meta:
        model = Notification
        fields = ['id', 'type', 'title', 'desc', 'read', 'time', 'created_at']
        read_only_fields = ['id', 'created_at']

    def get_time(self, obj):
        from django.utils.timesince import timesince
        return f"{timesince(obj.created_at)} ago"
