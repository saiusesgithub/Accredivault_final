from rest_framework import status, generics
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django.shortcuts import get_object_or_404
from django.core.paginator import Paginator
from django.http import HttpResponse
from django.core.files.storage import default_storage
from django.conf import settings
from .models import Document, AuditLog, Notification
from .serializers import (
    DocumentSerializer, UploadSerializer, StatusUpdateSerializer, 
    AuditLogSerializer, NotificationSerializer, NotificationSummarySerializer
)
from .validators import validate_document
from .audit import log_action_db, log_action
from .utils import get_user_from_headers, validate_role, get_encryption_key_from_settings, get_user_info, validate_admin_role
import logging
logger = logging.getLogger('documents')
import base64
from io import BytesIO
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
import re
import hashlib
import os
from django.utils import timezone

@api_view(['POST'])
def upload_document(request):
    """Upload a new document"""
    try:
        user_id, user_role = get_user_from_headers(request)
    except Exception as e:
        return Response({'error': 'Missing or invalid user headers'}, 
                       status=status.HTTP_400_BAD_REQUEST)
    
    # Restrict uploads to ADMIN (institution) only
    if user_role != 'ADMIN':
        return Response({'error': 'Only institutions (ADMIN) can upload documents'}, 
                       status=status.HTTP_403_FORBIDDEN)
    
    serializer = UploadSerializer(data=request.data)
    if serializer.is_valid():
        try:
            # Run AI validation (on metadata only)
            file = serializer.validated_data['file']
            ai_result = validate_document(file)
            
            # If validation fails (confidence 0), return error
            if ai_result['confidence'] == 0:
                return Response({
                    'error': 'File validation failed', 
                    'issues': ai_result['issues']
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Prepare crypto key
            key = get_encryption_key_from_settings()
            if key is None:
                return Response({'error': 'Encryption key missing on server'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            aesgcm = AESGCM(key)
            # Generate 12-byte IV for AES-GCM
            iv_bytes = os.urandom(12)
            plaintext = file.read()
            # Compute SHA-256 of plaintext
            file_hash = hashlib.sha256(plaintext).hexdigest()
            # Encrypt
            ciphertext = aesgcm.encrypt(iv_bytes, plaintext, None)
            # Store encrypted content in a Django File-like object
            encrypted_file = BytesIO(ciphertext)
            encrypted_file.name = file.name  # preserve filename
            # Create and save document with encrypted bytes
            document = Document(
                title=serializer.validated_data['title'],
                owner=user_id,
                ai_confidence=ai_result['confidence'],
                ai_issues=ai_result['issues'],
            )
            # Save file field first so storage backend handles writing
            document.file.save(file.name, encrypted_file, save=False)
            # Crypto metadata
            document.file_hash = file_hash
            document.enc_iv = base64.b64encode(iv_bytes).decode('utf-8')
            document.enc_tag = ''  # AESGCM ciphertext includes tag at the end; optional to store separately
            document.enc_alg = 'AES-256-GCM'
            document.storage_backend = 'S3' if getattr(settings, 'USE_S3', False) else 'LOCAL'
            document.save()
            
            # Log upload action
            log_action_db(document, 'UPLOAD', user_id)
            
            # Return response
            response_serializer = DocumentSerializer(document, context={'request': request})
            resp = response_serializer.data
            # Include simple manifest for verification flows
            resp['manifest'] = {
                'doc_id': document.doc_id,
                'file_hash': document.file_hash,
                'algorithm': document.enc_alg,
                'issued_at': document.created_at.isoformat()
            }
            return Response(resp, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            logger.error(f"Upload failed: {str(e)}")
            return Response({'error': 'Upload failed'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    else:
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def document_detail(request, doc_id):
    """Get document details"""
    try:
        document = get_object_or_404(Document, doc_id=doc_id)
        serializer = DocumentSerializer(document, context={'request': request})
        return Response(serializer.data)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def document_list(request):
    """Get list of documents with optional filtering"""
    try:
        documents = Document.objects.all().order_by('-created_at')
        
        # Apply filters
        owner = request.GET.get('owner')
        if owner:
            documents = documents.filter(owner=owner)
        
        status_filter = request.GET.get('status')
        if status_filter:
            documents = documents.filter(status=status_filter)
        
        # Pagination
        page = int(request.GET.get('page', 1))
        page_size = min(int(request.GET.get('page_size', 20)), 100)
        
        paginator = Paginator(documents, page_size)
        page_obj = paginator.get_page(page)
        
        serializer = DocumentSerializer(page_obj.object_list, many=True, context={'request': request})
        
        return Response({
            'results': serializer.data,
            'page': page,
            'pages': paginator.num_pages,
            'total': paginator.count
        })
        
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
def update_document_status(request, doc_id):
    """Update document status"""
    try:
        document = get_object_or_404(Document, doc_id=doc_id)
        serializer = StatusUpdateSerializer(data=request.data)
        
        if serializer.is_valid():
            new_status = serializer.validated_data['status']
            document.status = new_status
            document.save()
            
            # Log status change
            user_id = request.headers.get('X-User-Id', 'unknown')
            log_action_db(document, f'STATUS_CHANGE_{new_status}', user_id)
            
            return Response({'success': True, 'status': new_status})
        else:
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
def verify_document_file(request):
    """Verify document by uploading file - creates notification on failure"""
    try:
        doc_id = request.data.get('doc_id')
        if not doc_id:
            return Response({'error': 'doc_id is required'}, status=400)
        
        document = get_object_or_404(Document, doc_id=doc_id)
        
        if 'file' not in request.FILES:
            return Response({'error': 'No file uploaded'}, status=400)
        
        upload = request.FILES['file']
        if not upload.name.lower().endswith('.pdf'):
            return Response({'error': 'Only PDF files allowed'}, status=400)
        
        payload = upload.read()
        
        # 1) Try to extract embedded hash from stamped PDF comments tail
        embedded_hash = None
        try:
            tail_text = payload[-4096:].decode('utf-8', errors='ignore') if payload else ''
            m = re.search(r"%%ACREDIVAULT-HASH:([0-9a-fA-F]{64})", tail_text)
            if m:
                embedded_hash = m.group(1).lower()
        except Exception:
            embedded_hash = None

        if embedded_hash:
            calc_hash = embedded_hash
        else:
            # 2) Calculate hash of the uploaded file content (plaintext)
            # This should match the hash calculated during upload
            calc_hash = hashlib.sha256(payload).hexdigest()
        
        # Debug logging
        logger.info(f"File verification attempt - Doc ID: {doc_id}")
        logger.info(f"Embedded hash found: {embedded_hash is not None}")
        if embedded_hash:
            logger.info(f"Embedded hash: {embedded_hash}")
        logger.info(f"Calculated hash: {calc_hash}")
        logger.info(f"Stored hash: {document.file_hash}")
        logger.info(f"Hash match: {calc_hash.lower() == document.file_hash.lower()}")
        
        is_valid = (calc_hash.lower() == document.file_hash.lower())
        
        # Get verifier info from headers
        verifier_id = request.headers.get('X-User-Id', 'unknown')
        verifier_email = request.headers.get('X-User-Email', 'unknown@example.com')
        
        if not is_valid:
            # Create notification for verification failure
            notification = Notification.objects.create(
                type='VERIFICATION_FAILED',
                priority='HIGH',
                title=f'Document Verification Failed: {document.title}',
                message=f'Document "{document.title}" (ID: {doc_id}) failed verification. The uploaded file hash ({calc_hash[:16]}...) does not match the stored hash ({document.file_hash[:16]}...). This may indicate document tampering.',
                document=document,
                verifier_id=verifier_id,
                verifier_email=verifier_email
            )
            
            # Log the verification failure
            log_action(
                action='VERIFY_FAILED',
                actor=verifier_id,
                document=document,
                details=f'Hash mismatch: uploaded={calc_hash[:16]}..., stored={document.file_hash[:16]}...'
            )
        
        # Log the verification attempt
        log_action(
            action='VERIFY_ATTEMPT',
            actor=verifier_id,
            document=document,
            details=f'Verification {"succeeded" if is_valid else "failed"} via file upload'
        )
        
        return Response({
            'is_valid': is_valid,
            'document_id': doc_id,
            'document_title': document.title,
            'stored_hash': document.file_hash,
            'calculated_hash': calc_hash,
            'verification_method': 'file_upload',
            'notification_created': not is_valid
        })
        
    except Exception as e:
        return Response({'error': str(e)}, status=500)

@api_view(['POST'])
def verify_document_hash(request):
    """Verify document by hash - creates notification on failure"""
    try:
        doc_id = request.data.get('doc_id')
        file_hash = request.data.get('file_hash')
        
        if not doc_id or not file_hash:
            return Response({'error': 'Both doc_id and file_hash are required'}, status=400)
        
        document = get_object_or_404(Document, doc_id=doc_id)
        
        # Get verifier info from headers
        verifier_id = request.headers.get('X-User-Id', 'unknown')
        verifier_email = request.headers.get('X-User-Email', 'unknown@example.com')
        
        # Normalize hashes for comparison (case-insensitive)
        provided_hash = file_hash.lower().strip()
        stored_hash = document.file_hash.lower().strip()
        
        # Debug logging
        logger.info(f"Hash verification attempt - Doc ID: {doc_id}")
        logger.info(f"Provided hash: {provided_hash}")
        logger.info(f"Stored hash: {stored_hash}")
        logger.info(f"Hash match: {provided_hash == stored_hash}")
        
        is_valid = (provided_hash == stored_hash)
        
        if not is_valid:
            # Create notification for verification failure
            notification = Notification.objects.create(
                type='VERIFICATION_FAILED',
                priority='HIGH',
                title=f'Document Verification Failed: {document.title}',
                message=f'Document "{document.title}" (ID: {doc_id}) failed verification. The provided hash ({provided_hash[:16]}...) does not match the stored hash ({stored_hash[:16]}...). This may indicate document tampering.',
                document=document,
                verifier_id=verifier_id,
                verifier_email=verifier_email
            )
            
            # Log the verification failure
            log_action(
                action='VERIFY_FAILED',
                actor=verifier_id,
                document=document,
                details=f'Hash mismatch: provided={provided_hash[:16]}..., stored={stored_hash[:16]}...'
            )
        
        # Log the verification attempt
        log_action(
            action='VERIFY_ATTEMPT',
            actor=verifier_id,
            document=document,
            details=f'Verification {"succeeded" if is_valid else "failed"} via hash'
        )
        
        return Response({
            'is_valid': is_valid,
            'document_id': doc_id,
            'document_title': document.title,
            'stored_hash': document.file_hash,
            'provided_hash': file_hash,
            'verification_method': 'hash_verification',
            'notification_created': not is_valid
        })
        
    except Exception as e:
        return Response({'error': str(e)}, status=500)

# Notification Views
@api_view(['GET'])
def get_notifications(request):
    """Get all notifications for admin"""
    try:
        # Validate admin role
        user_info = get_user_info(request)
        if not user_info or not validate_admin_role(user_info):
            return Response({'error': 'Admin access required'}, status=403)
        
        # Get query parameters
        notification_type = request.query_params.get('type')
        is_read = request.query_params.get('is_read')
        priority = request.query_params.get('priority')
        
        # Build queryset
        notifications = Notification.objects.all()
        
        if notification_type:
            notifications = notifications.filter(type=notification_type)
        if is_read is not None:
            notifications = notifications.filter(is_read=is_read.lower() == 'true')
        if priority:
            notifications = notifications.filter(priority=priority)
        
        # Pagination
        page = int(request.query_params.get('page', 1))
        page_size = int(request.query_params.get('page_size', 20))
        start = (page - 1) * page_size
        end = start + page_size
        
        total_count = notifications.count()
        notifications_page = notifications[start:end]
        
        serializer = NotificationSerializer(notifications_page, many=True, context={'request': request})
        
        return Response({
            'notifications': serializer.data,
            'pagination': {
                'page': page,
                'page_size': page_size,
                'total_count': total_count,
                'total_pages': (total_count + page_size - 1) // page_size
            }
        })
        
    except Exception as e:
        return Response({'error': str(e)}, status=500)

@api_view(['GET'])
def get_notification_summary(request):
    """Get notification summary (unread count) for admin"""
    try:
        # Validate admin role
        user_info = get_user_info(request)
        if not user_info or not validate_admin_role(user_info):
            return Response({'error': 'Admin access required'}, status=403)
        
        unread_count = Notification.objects.filter(is_read=False).count()
        
        # Get counts by type
        type_counts = {}
        for notification_type, _ in Notification.NOTIFICATION_TYPES:
            type_counts[notification_type] = Notification.objects.filter(
                type=notification_type, 
                is_read=False
            ).count()
        
        # Get counts by priority
        priority_counts = {}
        for priority, _ in Notification.PRIORITY_LEVELS:
            priority_counts[priority] = Notification.objects.filter(
                priority=priority, 
                is_read=False
            ).count()
        
        return Response({
            'total_unread': unread_count,
            'by_type': type_counts,
            'by_priority': priority_counts
        })
        
    except Exception as e:
        return Response({'error': str(e)}, status=500)

@api_view(['POST'])
def mark_notification_read(request, notification_id):
    """Mark a notification as read"""
    try:
        # Validate admin role
        user_info = get_user_info(request)
        if not user_info or not validate_admin_role(user_info):
            return Response({'error': 'Admin access required'}, status=403)
        
        notification = get_object_or_404(Notification, id=notification_id)
        notification.mark_as_read()
        
        return Response({'success': True, 'message': 'Notification marked as read'})
        
    except Exception as e:
        return Response({'error': str(e)}, status=500)

@api_view(['POST'])
def mark_all_notifications_read(request):
    """Mark all notifications as read"""
    try:
        # Validate admin role
        user_info = get_user_info(request)
        if not user_info or not validate_admin_role(user_info):
            return Response({'error': 'Admin access required'}, status=403)
        
        Notification.objects.filter(is_read=False).update(
            is_read=True,
            read_at=timezone.now()
        )
        
        return Response({'success': True, 'message': 'All notifications marked as read'})
        
    except Exception as e:
        return Response({'error': str(e)}, status=500)

@api_view(['DELETE'])
def delete_notification(request, notification_id):
    """Delete a notification"""
    try:
        # Validate admin role
        user_info = get_user_info(request)
        if not user_info or not validate_admin_role(user_info):
            return Response({'error': 'Admin access required'}, status=403)
        
        notification = get_object_or_404(Notification, id=notification_id)
        notification.delete()
        
        return Response({'success': True, 'message': 'Notification deleted'})
        
    except Exception as e:
        return Response({'error': str(e)}, status=500)

@api_view(['GET'])
def get_audit_logs(request):
    """Get audit logs with optional document filtering"""
    doc_id = request.GET.get('doc_id')
    
    try:
        if doc_id:
            # Get audit logs for a specific document
            try:
                document = get_object_or_404(Document, doc_id=doc_id)
                logs = AuditLog.objects.filter(doc=document).order_by('-created_at')
            except Document.DoesNotExist:
                return Response({'error': 'Document not found'}, 
                               status=status.HTTP_404_NOT_FOUND)
        else:
            # Get all audit logs
            logs = AuditLog.objects.all().order_by('-created_at')
        
        # Apply pagination
        try:
            page = int(request.GET.get('page', 1))
            page_size = min(int(request.GET.get('page_size', 20)), 100)  # Max 100 per page
        except ValueError:
            return Response({'error': 'Invalid page or page_size parameter'}, 
                           status=status.HTTP_400_BAD_REQUEST)
        
        paginator = Paginator(logs, page_size)
        page_obj = paginator.get_page(page)
        
        serializer = AuditLogSerializer(page_obj.object_list, many=True)
        
        return Response({
            'results': serializer.data,
            'page': page,
            'pages': paginator.num_pages,
            'total': paginator.count
        })
        
    except Exception as e:
        return Response({'error': 'Failed to retrieve audit logs'}, 
                       status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
def debug_document_hash(request, doc_id):
    """Debug endpoint to check stored hash for a document"""
    try:
        document = get_object_or_404(Document, doc_id=doc_id)
        return Response({
            'doc_id': doc_id,
            'title': document.title,
            'stored_hash': document.file_hash,
            'stored_hash_lower': document.file_hash.lower(),
            'created_at': document.created_at.isoformat()
        })
    except Exception as e:
        return Response({'error': str(e)}, status=500)