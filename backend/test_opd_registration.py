
import requests
import datetime

BASE_URL = "http://localhost:8006/opd"

def test_opd_flow():
    # 1. Register Patient for OPD
    visit_date = datetime.datetime.now().strftime("%Y-%m-%d")
    opd_data = {
        "uhid": "SWA-2026-001",
        "department": "General Medicine",
        "doctor": "Dr. Smith",
        "visit_date": visit_date,
        "chief_complaint": "Fever and Headache"
    }
    
    print("Registering OPD Patient...")
    response = requests.post(f"{BASE_URL}/register", json=opd_data)
    print(f"Register Response: {response.json()}")
    assert response.status_code == 200
    assert response.json()["success"] == True
    token_1 = response.json()["token_number"]
    
    # 2. Register Another Patient (Check Increment)
    print("Registering Second OPD Patient...")
    response = requests.post(f"{BASE_URL}/register", json=opd_data)
    print(f"Register Response: {response.json()}")
    token_2 = response.json()["token_number"]
    assert token_2 == token_1 + 1
    
    # 3. Get Queue
    print("Fetching OPD Queue...")
    response = requests.get(f"{BASE_URL}/queue")
    print(f"Queue Response Length: {len(response.json())}")
    assert response.status_code == 200
    queue = response.json()
    assert len(queue) >= 2
    assert queue[0]["token_number"] < queue[1]["token_number"]
    
    print("OPD Flow Test Passed!")

if __name__ == "__main__":
    try:
        test_opd_flow()
    except Exception as e:
        print(f"Test Failed: {e}")
