#!/usr/bin/env python3
"""
Test script to debug verification issues
"""

import requests
import json

# Configuration
BASE_URL = "http://localhost:8000/api"
DOC_ID = "doc-ba9abecb"  # From your screenshot
FILE_HASH = "81deb88a9382fe88940560d295c9f16f5a5e7397c187f9dd2c34f65d14e77dbd"  # From your screenshot

# Headers for verifier user
headers = {
    'X-User-Id': 'verifier456',
    'X-User-Role': 'VERIFIER',
    'X-User-Email': 'verifier@company.com'
}

def test_debug_hash():
    """Test the debug endpoint to see stored hash"""
    print("🔍 Testing debug endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/debug/{DOC_ID}/hash/", headers=headers)
        if response.status_code == 200:
            data = response.json()
            print(f"✅ Debug info for {DOC_ID}:")
            print(f"   Title: {data['title']}")
            print(f"   Stored Hash: {data['stored_hash']}")
            print(f"   Stored Hash (lower): {data['stored_hash_lower']}")
            print(f"   Created: {data['created_at']}")
            return data['stored_hash']
        else:
            print(f"❌ Debug failed: {response.status_code} - {response.text}")
            return None
    except Exception as e:
        print(f"❌ Debug error: {e}")
        return None

def test_hash_verification(stored_hash):
    """Test hash verification"""
    print("\n🔍 Testing hash verification...")
    try:
        data = {
            'doc_id': DOC_ID,
            'file_hash': FILE_HASH
        }
        response = requests.post(f"{BASE_URL}/verify/", json=data, headers=headers)
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Hash verification result:")
            print(f"   Valid: {result['is_valid']}")
            print(f"   Method: {result['verification_method']}")
            print(f"   Provided Hash: {result['provided_hash']}")
            print(f"   Stored Hash: {result['stored_hash']}")
            
            if not result['is_valid']:
                print(f"   ❌ HASH MISMATCH!")
                print(f"   Expected: {stored_hash}")
                print(f"   Got: {FILE_HASH}")
        else:
            print(f"❌ Hash verification failed: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"❌ Hash verification error: {e}")

def test_file_verification():
    """Test file verification (you'll need to provide the original PDF file)"""
    print("\n🔍 Testing file verification...")
    print("⚠️  Note: You need to provide the ORIGINAL PDF file (not the stamped one)")
    print("   Place your original PDF file in the same directory as this script")
    print("   and name it 'test_document.pdf'")
    
    try:
        with open('test_document.pdf', 'rb') as f:
            files = {'file': f}
            data = {'doc_id': DOC_ID}
            response = requests.post(f"{BASE_URL}/verify/file/", files=files, data=data, headers=headers)
            
            if response.status_code == 200:
                result = response.json()
                print(f"✅ File verification result:")
                print(f"   Valid: {result['is_valid']}")
                print(f"   Method: {result['verification_method']}")
                print(f"   Calculated Hash: {result['calculated_hash']}")
                print(f"   Stored Hash: {result['stored_hash']}")
            else:
                print(f"❌ File verification failed: {response.status_code} - {response.text}")
    except FileNotFoundError:
        print("❌ test_document.pdf not found. Please place your original PDF file in this directory.")
    except Exception as e:
        print(f"❌ File verification error: {e}")

def main():
    print("🚀 Starting verification debug test...")
    print(f"Document ID: {DOC_ID}")
    print(f"File Hash: {FILE_HASH}")
    print("=" * 60)
    
    # Test 1: Debug endpoint
    stored_hash = test_debug_hash()
    
    if stored_hash:
        # Test 2: Hash verification
        test_hash_verification(stored_hash)
        
        # Test 3: File verification
        test_file_verification()
    
    print("\n" + "=" * 60)
    print("🎯 Debug Summary:")
    print("1. Check if the stored hash matches what you expect")
    print("2. Verify you're using the correct hash value")
    print("3. For file verification, use the ORIGINAL PDF (not the stamped one)")
    print("4. Check the Django logs for detailed debug information")

if __name__ == "__main__":
    main()
