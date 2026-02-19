
import requests
import datetime
import time

BASE_URL = "http://localhost:8008"

def test_ipd_flow():
    # Helper to print steps
    def log(msg):
        print(f"\n[STEP] {msg}")

    # 1. Register a Patient
    log("Registering Patient for IPD")
    patient_data = {
        "full_name": "IPD Test Patient",
        "phone": "9999999999",
        "age": 60,
        "gender": "Female",
        "address": "IPD Address"
    }
    res = requests.post(f"{BASE_URL}/patients/", json=patient_data)
    uhid = res.json()["uhid"]
    print(f"UHID: {uhid}")

    # 2. Admit Patient
    log("Admitting Patient")
    admit_data = {
        "uhid": uhid,
        "ward": "General Ward",
        "bed_number": "G-101",
        "doctor": "Dr. House",
        "diagnosis": "Severe Pneumonia"
    }
    res = requests.post(f"{BASE_URL}/ipd/admit", json=admit_data)
    print(res.json())
    assert res.json()["success"] == True

    # 3. Verify Admitted List
    log("Checking Admitted List")
    res = requests.get(f"{BASE_URL}/ipd/admitted")
    admitted = res.json()
    print(f"Admitted Count: {len(admitted)}")
    assert len(admitted) > 0
    
    # Find our patient
    ipd_record = None
    for rec in admitted:
        if rec["uhid"] == uhid:
            ipd_record = rec
            break
            
    assert ipd_record is not None
    ipd_id = ipd_record["_id"]
    print(f"IPD ID: {ipd_id}")

    # 4. Transfer Ward
    log("Transferring Ward")
    transfer_data = {
        "ward": "ICU",
        "bed_number": "ICU-05"
    }
    res = requests.put(f"{BASE_URL}/ipd/transfer/{ipd_id}", json=transfer_data)
    print(res.json())
    assert res.json()["success"] == True

    # 5. Add Progress Note
    log("Adding Progress Note")
    note_data = {
        "ipd_id": ipd_id,
        "note": "Patient stable, showing improvement."
    }
    res = requests.post(f"{BASE_URL}/ipd/progress-note", json=note_data)
    print(res.json())
    assert res.json()["success"] == True

    # 6. Schedule Procedure
    log("Scheduling Procedure")
    proc_data = {
        "ipd_id": ipd_id,
        "procedure_name": "Bronchoscopy",
        "scheduled_date": "2026-03-01"
    }
    res = requests.post(f"{BASE_URL}/ipd/schedule-procedure", json=proc_data)
    print(res.json())
    assert res.json()["success"] == True

    # 7. Discharge Patient
    log("Discharging Patient")
    res = requests.put(f"{BASE_URL}/ipd/discharge/{ipd_id}")
    print(res.json())
    assert res.json()["success"] == True

    # 8. Verify Removed from Admitted List
    log("Verifying Discharge")
    res = requests.get(f"{BASE_URL}/ipd/admitted")
    admitted_after = res.json()
    
    # Check if our patient is GONE from admitted list
    found_after = any(rec["_id"] == ipd_id for rec in admitted_after)
    assert not found_after
    print("Patient successfully removed from admitted list.")

    print("\nIPD Flow Test Passed!")

if __name__ == "__main__":
    try:
        test_ipd_flow()
    except Exception as e:
        print(f"Test Failed: {e}")
