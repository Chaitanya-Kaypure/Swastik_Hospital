
import requests
from bson import ObjectId

BASE_URL = "http://localhost:8010"

def test_lab_flow():
    # Helper to print steps
    def log(msg):
        print(f"\n[STEP] {msg}")

    # 1. Create a Pending Lab Order via Clinical API
    # We need a valid OPD ID and UHID. For simplicity in this isolated test, 
    # we can try to find an existing one or create a dummy one if we had a setup helpers.
    # But since we have `active_opd` from previous tests, let's just insert one directly if possible?
    # No, let's use the clinical route to be integration-correct.
    
    log("Setting up: Creating Patient & OPD for Lab Order")
    # Register Patient
    p_res = requests.post(f"{BASE_URL}/patients/", json={
        "full_name": "Lab Test Patient", "phone": "111", "age": 20, "gender": "M", "address": "Lab St"
    })
    uhid = p_res.json()["uhid"]
    
    # Register OPD
    opd_res = requests.post(f"{BASE_URL}/opd/register", json={
        "uhid": uhid, "department": "Pathology", "doctor": "Dr. Lab", "visit_date": "2026-02-18", "chief_complaint": "Checkup"
    })
    # We need OPD ID, but register doesn't return it directly in token response?
    # Wait, register returns success and token_number. We need the _id.
    # We can get it via queue or next patient or finding it.
    # Let's use /clinical/next (but we must ensure we are next).
    # Ideally opd register should return _id or we fetch queue.
    
    # Fetch Queue to find our patient
    q_res = requests.get(f"{BASE_URL}/opd/queue")
    queue = q_res.json()
    my_opd = next((x for x in queue if x["uhid"] == uhid), None)
    
    if not my_opd:
        print("Failed to find OPD record in queue for test setup.")
        return
        
    opd_id = my_opd["_id"]
    print(f"OPD ID: {opd_id}")
    
    # Order Lab
    log("Creating Lab Order")
    lab_data = {
        "opd_id": opd_id,
        "tests": ["Blood Group", "Hemoglobin"]
    }
    requests.post(f"{BASE_URL}/clinical/send-to-lab", json=lab_data)
    
    # 2. Get Pending Lab Orders
    log("Fetching Pending Lab Orders")
    res = requests.get(f"{BASE_URL}/lab/pending")
    pending = res.json()
    print(f"Pending Count: {len(pending)}")
    
    # Find our order
    my_order = next((x for x in pending if x["opd_id"] == opd_id), None)
    assert my_order is not None
    lab_id = my_order["_id"]
    print(f"Lab Order ID: {lab_id}")
    
    # 3. Complete Lab Test
    log("Completing Lab Test")
    report_data = {
        "report": "Blood Group: O+, Hemoglobin: 14.5"
    }
    res = requests.put(f"{BASE_URL}/lab/complete/{lab_id}", json=report_data)
    print(res.json())
    assert res.json()["success"] == True
    
    # 4. Verify Removed from Pending
    res = requests.get(f"{BASE_URL}/lab/pending")
    pending_after = res.json()
    found = any(x["_id"] == lab_id for x in pending_after)
    assert not found
    print("Order removed from pending list.")
    
    # 5. Get Lab Report for OPD
    log("Fetching Lab Report for OPD")
    res = requests.get(f"{BASE_URL}/lab/report/{opd_id}")
    reports = res.json()
    print(f"Reports Found: {len(reports)}")
    assert len(reports) > 0
    assert reports[0]["status"] == "Completed"
    assert "Blood Group: O+" in reports[0]["report"]

    print("\nLab Flow Test Passed!")

if __name__ == "__main__":
    try:
        test_lab_flow()
    except Exception as e:
        print(f"Test Failed: {e}")
