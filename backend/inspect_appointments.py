import requests
import json

try:
    response = requests.get("http://127.0.0.1:8001/appointments")
    if response.status_code == 200:
        appointments = response.json()
        with open("e:/swastik-hospital-frontend-main/backend/appointments_data.json", "w") as f:
            json.dump(appointments, f, indent=2)
        print(f"Saved {len(appointments)} appointments to appointments_data.json")
    else:
        print(f"Error: {response.status_code}")
except Exception as e:
    print(f"Exception: {e}")
