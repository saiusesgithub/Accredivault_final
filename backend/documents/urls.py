from django.urls import path
from . import views

urlpatterns = [
    # Document management
    path('docs/upload/', views.upload_document, name='upload_document'),
    path('docs/<str:doc_id>/', views.document_detail, name='document_detail'),
    path('docs/', views.document_list, name='document_list'),
    path('docs/<str:doc_id>/status/', views.update_document_status, name='update_document_status'),
    
    # Debug endpoint
    path('debug/<str:doc_id>/hash/', views.debug_document_hash, name='debug_document_hash'),
    
    # Audit logs
    path('audit/', views.get_audit_logs, name='get_audit_logs'),
    
    # Verification endpoints
    path('verify/', views.verify_document_hash, name='verify_document_hash'),
    path('verify/file/', views.verify_document_file, name='verify_document_file'),
    
    # Notification endpoints
    path('notifications/', views.get_notifications, name='get_notifications'),
    path('notifications/summary/', views.get_notification_summary, name='get_notification_summary'),
    path('notifications/<uuid:notification_id>/read/', views.mark_notification_read, name='mark_notification_read'),
    path('notifications/read-all/', views.mark_all_notifications_read, name='mark_all_notifications_read'),
    path('notifications/<uuid:notification_id>/', views.delete_notification, name='delete_notification'),
]