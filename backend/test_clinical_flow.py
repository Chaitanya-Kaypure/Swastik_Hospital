
import requests
import datetime
import time

BASE_URL = "http://localhost:8007"

def test_clinical_flow():
    # Helper to print steps
    def log(msg):
        print(f"\n[STEP] {msg}")

    # 1. Register a Patient
    log("Registering Patient")
    patient_data = {
        "full_name": "Clinical Test Patient",
        "phone": "5555555555",
        "age": 45,
        "gender": "Male",
        "address": "Test Address"
    }
    res = requests.post(f"{BASE_URL}/patients/", json=patient_data)
    uhid = res.json()["uhid"]
    print(f"UHID: {uhid}")

    # 2. Register into OPD
    log("Registering into OPD")
    visit_date = datetime.datetime.now().strftime("%Y-%m-%d")
    opd_data = {
        "uhid": uhid,
        "department": "Cardiology",
        "doctor": "Dr. Heart",
        "visit_date": visit_date,
        "chief_complaint": "Chest Pain"
    }
    res = requests.post(f"{BASE_URL}/opd/register", json=opd_data)
    print(res.json())
    
    # 3. Get Next Patient (Should be our patient if queue was empty or first)
    # We might get other patients if they are waiting, so let's loop until we find ours or empty
    log("Getting Next Patient")
    
    # Simple check: Get Next
    res = requests.get(f"{BASE_URL}/clinical/next")
    patient = res.json()
    print(f"Next Patient to see: {patient.get('uhid')}, Token: {patient.get('token_number')}")
    
    opd_id = patient.get("_id")
    
    # 4. Start Consultation
    log(f"Starting Consultation for OPD ID: {opd_id}")
    res = requests.put(f"{BASE_URL}/clinical/start/{opd_id}")
    print(res.json())
    assert res.json()["success"] == True

    # 5. Order Labs
    log("Ordering Labs")
    lab_data = {
        "opd_id": opd_id,
        "tests": ["ECG", "Troponin"]
    }
    res = requests.post(f"{BASE_URL}/clinical/send-to-lab", json=lab_data)
    print(res.json())
    assert res.json()["success"] == True

    # 6. Prescribe Meds
    log("Prescribing Meds")
    med_data = {
        "opd_id": opd_id,
        "medications": [
            {"name": "Aspirin", "dose": "75mg", "duration": "Lifetime"}
        ]
    }
    res = requests.post(f"{BASE_URL}/clinical/prescription", json=med_data)
    print(res.json())
    assert res.json()["success"] == True

    # 7. Complete Consultation
    log("Completing Consultation")
    consult_data = {
        "opd_id": opd_id,
        "chief_complaint": "Chest Pain",
        "history_present_illness": "Started 2 hours ago",
        "examination": "BP 140/90",
        "vitals": {"bp": "140/90", "pulse": "90", "temp": "98.6", "spo2": "98"},
        "diagnosis": "Angina Pectoris"
    }
    res = requests.post(f"{BASE_URL}/clinical/complete", json=consult_data)
    print(res.json())
    assert res.json()["success"] == True

    # 8. Check History
    log("Checking Patient History")
    res = requests.get(f"{BASE_URL}/clinical/history/{uhid}")
    history = res.json()
    print(f"History Count: {len(history)}")
    assert len(history) > 0
    print(f"Latest Diagnosis: {history[0]['diagnosis']}")

    print("\nClinical Flow Test Passed!")

if __name__ == "__main__":
    try:
        test_clinical_flow()
    except Exception as e:
        print(f"Test Failed: {e}")
