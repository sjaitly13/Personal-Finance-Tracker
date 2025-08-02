#!/usr/bin/env python3
"""
Simple test script to verify the Personal Finance Tracker backend API
"""

import requests
import json
from datetime import datetime

# API base URL
BASE_URL = "http://localhost:8005"

def test_health_check():
    """Test the health check endpoint."""
    print("Testing health check...")
    try:
        response = requests.get(f"{BASE_URL}/health")
        if response.status_code == 200:
            print("✅ Health check passed")
            print(f"Response: {response.json()}")
        else:
            print(f"❌ Health check failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Health check error: {e}")

def test_user_registration():
    """Test user registration."""
    print("\nTesting user registration...")
    user_data = {
        "email": "test@example.com",
        "username": "testuser",
        "password": "TestPass123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/register", json=user_data)
        if response.status_code == 200:
            print("✅ User registration passed")
            print(f"Response: {response.json()}")
        else:
            print(f"❌ User registration failed: {response.status_code}")
            print(f"Error: {response.json()}")
    except Exception as e:
        print(f"❌ User registration error: {e}")

def test_user_login():
    """Test user login and get token."""
    print("\nTesting user login...")
    login_data = {
        "email": "test@example.com",
        "password": "TestPass123"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
        if response.status_code == 200:
            print("✅ User login passed")
            token_data = response.json()
            print(f"Token received: {token_data['access_token'][:20]}...")
            return token_data['access_token']
        else:
            print(f"❌ User login failed: {response.status_code}")
            print(f"Error: {response.json()}")
            return None
    except Exception as e:
        print(f"❌ User login error: {e}")
        return None

def test_create_transaction(token):
    """Test creating a transaction."""
    print("\nTesting transaction creation...")
    transaction_data = {
        "amount": 100.50,
        "description": "Test transaction",
        "category": "Food",
        "transaction_type": "expense",
        "date": datetime.now().isoformat()
    }
    
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        response = requests.post(f"{BASE_URL}/transactions/", json=transaction_data, headers=headers)
        if response.status_code == 200:
            print("✅ Transaction creation passed")
            print(f"Response: {response.json()}")
        else:
            print(f"❌ Transaction creation failed: {response.status_code}")
            print(f"Error: {response.json()}")
    except Exception as e:
        print(f"❌ Transaction creation error: {e}")

def test_get_transactions(token):
    """Test getting transactions."""
    print("\nTesting get transactions...")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        response = requests.get(f"{BASE_URL}/transactions/", headers=headers)
        if response.status_code == 200:
            print("✅ Get transactions passed")
            data = response.json()
            print(f"Found {data['total']} transactions")
        else:
            print(f"❌ Get transactions failed: {response.status_code}")
            print(f"Error: {response.json()}")
    except Exception as e:
        print(f"❌ Get transactions error: {e}")

def test_analytics(token):
    """Test analytics endpoints."""
    print("\nTesting analytics...")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        # Test summary
        response = requests.get(f"{BASE_URL}/analytics/summary", headers=headers)
        if response.status_code == 200:
            print("✅ Analytics summary passed")
            print(f"Summary: {response.json()}")
        else:
            print(f"❌ Analytics summary failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Analytics summary error: {e}")

def main():
    """Run all tests."""
    print("🧪 Starting backend API tests...")
    print(f"Testing API at: {BASE_URL}")
    
    # Test health check
    test_health_check()
    
    # Test user registration
    test_user_registration()
    
    # Test user login
    token = test_user_login()
    
    if token:
        # Test authenticated endpoints
        test_create_transaction(token)
        test_get_transactions(token)
        test_analytics(token)
    
    print("\n✅ All tests completed!")

if __name__ == "__main__":
    main() 