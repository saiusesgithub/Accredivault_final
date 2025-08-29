#!/usr/bin/env python3
"""
Test script for the notification system
"""

import requests
import json

BASE_URL = "http://localhost:8000/api"

def test_notification_system():
    """Test the complete notification flow"""
    
    print("🧪 Testing Notification System")
    print("=" * 50)
    
    # Test 1: Get notifications (should require admin)
    print("\n1. Testing get notifications (admin required)...")
    try:
        response = requests.get(f"{BASE_URL}/notifications/")
        print(f"   Status: {response.status_code}")
        if response.status_code == 403:
            print("   ✅ Correctly requires admin authentication")
        else:
            print(f"   ❌ Unexpected status: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 2: Get notification summary (should require admin)
    print("\n2. Testing get notification summary (admin required)...")
    try:
        response = requests.get(f"{BASE_URL}/notifications/summary/")
        print(f"   Status: {response.status_code}")
        if response.status_code == 403:
            print("   ✅ Correctly requires admin authentication")
        else:
            print(f"   ❌ Unexpected status: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 3: Test verification failure notification (should work without auth)
    print("\n3. Testing verification failure notification...")
    try:
        # This should create a notification when verification fails
        response = requests.post(f"{BASE_URL}/verify/", json={
            "doc_id": "test-doc-123",
            "file_hash": "invalid-hash-123"
        })
        print(f"   Status: {response.status_code}")
        if response.status_code == 404:
            print("   ✅ Correctly handles non-existent document")
        else:
            print(f"   ❌ Unexpected status: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 4: Test file verification failure notification
    print("\n4. Testing file verification failure notification...")
    try:
        # Create a dummy file for testing
        files = {'file': ('test.pdf', b'fake pdf content', 'application/pdf')}
        data = {'doc_id': 'test-doc-456'}
        
        response = requests.post(f"{BASE_URL}/verify/file/", files=files, data=data)
        print(f"   Status: {response.status_code}")
        if response.status_code == 404:
            print("   ✅ Correctly handles non-existent document")
        else:
            print(f"   ❌ Unexpected status: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    print("\n" + "=" * 50)
    print("🎯 Notification System Test Complete!")
    print("\nTo test with admin access:")
    print("1. Start the admin portal frontend")
    print("2. Login with an .edu email address")
    print("3. Navigate to the Notifications page")
    print("4. Try verifying a document with wrong hash in user portal")

if __name__ == "__main__":
    test_notification_system()
