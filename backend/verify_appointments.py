import requests
import json
from datetime import datetime

BASE_URL = "http://127.0.0.1:8000"

def test_appointments():
    print("Testing Appointment Endpoints...")

    # 1. Create Appointment
    appointment_data = {
        "id": f"TEST-{datetime.now().strftime('%H%M%S')}",
        "patientName": "Test Patient",
        "phone": "9999999999",
        "date": datetime.now().strftime("%Y-%m-%d"),
        "timeSlot": "10:00",
        "doctorId": 1,
        "departmentId": 1,
        "status": "Scheduled"
    }
    
    print(f"Creating appointment: {appointment_data['id']}")
    try:
        res = requests.post(f"{BASE_URL}/appointments", json=appointment_data)
        if res.status_code == 200:
            print("✅ Appointment created successfully")
            print(res.json())
        else:
            print(f"❌ Failed to create appointment: {res.text}")
    except Exception as e:
        print(f"❌ Error creating appointment: {e}")

    # 2. Get Appointments
    print("\nFetching appointments...")
    try:
        res = requests.get(f"{BASE_URL}/appointments")
        if res.status_code == 200:
            appointments = res.json()
            print(f"✅ Fetched {len(appointments)} appointments")
            found = False
            for apt in appointments:
                if apt['id'] == appointment_data['id']:
                    print("✅ Found newly created appointment")
                    found = True
                    break
            if not found:
                print("❌ Created appointment not found in list")
        else:
            print(f"❌ Failed to fetch appointments: {res.text}")
    except Exception as e:
        print(f"❌ Error fetching appointments: {e}")

if __name__ == "__main__":
    test_appointments()
