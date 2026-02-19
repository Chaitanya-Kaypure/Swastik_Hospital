import requests
import time

# Configuration
BASE_URL = "http://localhost:8000"

def run_verification():
    # 1. Get Doctors (verifies seeding worked previously)
    print("--> GET /doctors")
    try:
        response = requests.get(f"{BASE_URL}/doctors")
        response.raise_for_status()
        doctors = response.json()
        print(doctors)
        if not doctors:
            print("!!! No doctors found. Run seed_data.py first.")
            return
        doctor_name_1 = doctors[0]["name"]
        print(f"Doctor found: {doctor_name_1}")
    except Exception as e:
        print(f"!!! Failed to get doctors: {e}")
        return

    # 2. Register Patient
    print("\n--> POST /patients")
    patient_data = {
        "full_name": "Test Patient",
        "age": 30,
        "gender": "Male",
        "phone": "9999999999"
    }
    response = requests.post(f"{BASE_URL}/patients", json=patient_data)
    print(response.json())
    uhid = response.json().get("uhid")
    if not uhid:
        print("!!! Failed to get UHID")
        return

    # 3. Register OPD
    print(f"\n--> POST /opd (for {uhid})")
    opd_data = {
        "uhid": uhid,
        "doctor": doctor_name_1
    }
    response = requests.post(f"{BASE_URL}/opd", json=opd_data)
    print(response.json())

    # 4. Register IPD
    print(f"\n--> POST /ipd (for {uhid})")
    ipd_data = {
        "uhid": uhid,
        "doctor": doctor_name_1,
        "ward": "General",
        "bed": "101"
    }
    response = requests.post(f"{BASE_URL}/ipd", json=ipd_data)
    print(response.json())

    # 5. Clinical OPD
    print("\n--> GET /clinical/opd")
    response = requests.get(f"{BASE_URL}/clinical/opd")
    print(response.json())

    # 6. Clinical IPD
    print("\n--> GET /clinical/ipd")
    response = requests.get(f"{BASE_URL}/clinical/ipd")
    print(response.json())

if __name__ == "__main__":
    run_verification()
