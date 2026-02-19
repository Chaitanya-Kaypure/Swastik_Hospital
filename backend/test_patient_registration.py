
import requests
import datetime

BASE_URL = "http://localhost:8005/patients/"

def test_register_patient():
    patient_data = {
        "full_name": "John Doe",
        "phone": "9876543210",
        "age": 30,
        "gender": "Male",
        "address": "123 Main St"
    }
    
    response = requests.post(BASE_URL, json=patient_data)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.json()}")
    
    assert response.status_code == 200
    data = response.json()
    assert data["success"] == True
    assert "uhid" in data
    
    # Check UHID format
    current_year = datetime.datetime.now().year
    expected_prefix = f"SWA-{current_year}-"
    assert data["uhid"].startswith(expected_prefix)
    print("Patient Registration Test Passed!")
    print(f"Generated UHID: {data['uhid']}")

if __name__ == "__main__":
    try:
        test_register_patient()
    except Exception as e:
        print(f"Test Failed: {e}")
