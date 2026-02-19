
import requests

BASE_URL = "http://localhost:8003/auth/login"

def test_login():
    # Test Success
    response = requests.post(BASE_URL, json={"username": "user123", "password": "Pass@123"})
    print(f"Success Test: {response.json()}")
    assert response.status_code == 200
    assert response.json()["success"] == True

    # Test Failure
    response = requests.post(BASE_URL, json={"username": "user123", "password": "wrongpassword"})
    print(f"Failure Test: {response.json()}")
    assert response.json()["success"] == False

if __name__ == "__main__":
    try:
        test_login()
        print("All tests passed!")
    except Exception as e:
        print(f"Test failed: {e}")
