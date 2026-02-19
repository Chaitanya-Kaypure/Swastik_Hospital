
import requests

BASE_URL = "http://localhost:8009"

def test_dashboard():
    print("Fetching Dashboard Stats...")
    response = requests.get(f"{BASE_URL}/dashboard/stats")
    
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.json()}")
    
    assert response.status_code == 200
    data = response.json()
    
    required_keys = [
        "total_patients", 
        "active_opd", 
        "admitted_ipd", 
        "today_registrations", 
        "pending_lab_tests"
    ]
    
    for key in required_keys:
        assert key in data
        assert isinstance(data[key], int)
        
    print("Dashboard Stats Test Passed!")

if __name__ == "__main__":
    try:
        test_dashboard()
    except Exception as e:
        print(f"Test Failed: {e}")
