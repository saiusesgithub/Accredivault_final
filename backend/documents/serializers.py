from rest_framework import serializers
from .models import Document, AuditLog, Notification

class DocumentSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()
    ai = serializers.SerializerMethodField()
    hash = serializers.CharField(source='file_hash', read_only=True)
    uploaded_at = serializers.DateTimeField(source='created_at', read_only=True)
    
    class Meta:
        model = Document
        fields = ['doc_id', 'title', 'owner', 'file', 'file_url', 'status', 'ai', 'hash', 'uploaded_at', 'storage_backend']
    
    def get_file_url(self, obj):
        if obj.file:
            return self.context['request'].build_absolute_uri(obj.file.url)
        return None
    
    def get_ai(self, obj):
        return {
            'confidence': obj.ai_confidence or 0,
            'issues': obj.ai_issues or []
        }

class NotificationSerializer(serializers.ModelSerializer):
    document_title = serializers.CharField(source='document.title', read_only=True)
    document_owner = serializers.CharField(source='document.owner', read_only=True)
    time_ago = serializers.SerializerMethodField()
    priority_color = serializers.SerializerMethodField()
    
    class Meta:
        model = Notification
        fields = [
            'id', 'type', 'priority', 'title', 'message', 'document_title', 
            'document_owner', 'verifier_id', 'verifier_email', 'is_read', 
            'created_at', 'read_at', 'time_ago', 'priority_color'
        ]
    
    def get_time_ago(self, obj):
        from django.utils import timezone
        from datetime import timedelta
        
        now = timezone.now()
        diff = now - obj.created_at
        
        if diff.days > 0:
            return f"{diff.days} day{'s' if diff.days != 1 else ''} ago"
        elif diff.seconds > 3600:
            hours = diff.seconds // 3600
            return f"{hours} hour{'s' if hours != 1 else ''} ago"
        elif diff.seconds > 60:
            minutes = diff.seconds // 60
            return f"{minutes} minute{'s' if minutes != 1 else ''} ago"
        else:
            return "Just now"
    
    def get_priority_color(self, obj):
        colors = {
            'LOW': '#10b981',      # Green
            'MEDIUM': '#f59e0b',   # Amber
            'HIGH': '#ef4444',     # Red
            'CRITICAL': '#dc2626', # Dark Red
        }
        return colors.get(obj.priority, '#6b7280')

class NotificationSummarySerializer(serializers.ModelSerializer):
    unread_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Notification
        fields = ['unread_count']
    
    def get_unread_count(self, obj):
        return Notification.objects.filter(is_read=False).count()

class UploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = ['title', 'owner', 'file']
    
    def validate_file(self, value):
        if not value.name.lower().endswith('.pdf'):
            raise serializers.ValidationError("Only PDF files are allowed.")
        
        if value.size > 10 * 1024 * 1024:  # 10MB
            raise serializers.ValidationError("File size must be under 10MB.")
        
        return value

class AuditLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = AuditLog
        fields = '__all__'

class StatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Document.STATUS_CHOICES)

class DocumentListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for document lists"""
    ai = serializers.SerializerMethodField()
    uploaded_at = serializers.DateTimeField(source='created_at', read_only=True)
    
    class Meta:
        model = Document
        fields = [
            'doc_id', 'title', 'owner', 'status', 
            'ai', 'uploaded_at'
        ]
    
    def get_ai(self, obj):
        return {
            'confidence': obj.ai_confidence or 0,
            'issues': obj.ai_issues or []
        }