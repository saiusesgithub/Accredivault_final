#!/usr/bin/env python3
"""
Test script for the user portal verification endpoints
"""

import requests
import json

BASE_URL = "http://localhost:8000/api"

def test_user_portal_endpoints():
    """Test the user portal verification endpoints"""
    
    print("🧪 Testing User Portal Endpoints")
    print("=" * 50)
    
    # Test 1: Test verification by hash (should work without auth)
    print("\n1. Testing verification by hash...")
    try:
        response = requests.post(f"{BASE_URL}/verify/", json={
            "doc_id": "test-doc-123",
            "file_hash": "invalid-hash-123"
        })
        print(f"   Status: {response.status_code}")
        if response.status_code == 404:
            print("   ✅ Correctly handles non-existent document")
        else:
            print(f"   Response: {response.json()}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 2: Test verification by file (should work without auth)
    print("\n2. Testing verification by file...")
    try:
        # Create a dummy file for testing
        files = {'file': ('test.pdf', b'fake pdf content', 'application/pdf')}
        data = {'doc_id': 'test-doc-456'}
        
        response = requests.post(f"{BASE_URL}/verify/file/", files=files, data=data)
        print(f"   Status: {response.status_code}")
        if response.status_code == 404:
            print("   ✅ Correctly handles non-existent document")
        else:
            print(f"   Response: {response.json()}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 3: Test with proper headers (simulating user portal)
    print("\n3. Testing with user headers...")
    try:
        headers = {
            'X-User-Id': 'test-verifier-123',
            'X-User-Role': 'VERIFIER',
            'X-User-Email': 'verifier@company.com'
        }
        
        response = requests.post(f"{BASE_URL}/verify/", 
                               json={"doc_id": "test-doc-789", "file_hash": "invalid-hash"},
                               headers=headers)
        print(f"   Status: {response.status_code}")
        if response.status_code == 404:
            print("   ✅ Correctly handles non-existent document with headers")
        else:
            print(f"   Response: {response.json()}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    print("\n" + "=" * 50)
    print("🎯 User Portal Endpoint Test Complete!")
    print("\nTo test the complete flow:")
    print("1. Start the user portal: cd user-portal && npm run dev")
    print("2. Go to http://localhost:5173")
    print("3. Try verifying a document with wrong hash")
    print("4. Check the admin portal notifications")

if __name__ == "__main__":
    test_user_portal_endpoints()
