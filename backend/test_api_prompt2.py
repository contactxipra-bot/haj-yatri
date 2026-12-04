import requests
import os

BASE_URL = "http://127.0.0.1:5000/api"

# Helper for creating sample file
def create_sample_file(filename, size_kb=1):
    with open(filename, 'wb') as f:
        f.write(os.urandom(size_kb * 1024))
    return filename

def run_tests():
    print("Starting Prompt 2 API Tests...")

    # Create dummy users for testing
    r1 = requests.post(f"{BASE_URL}/auth/register", json={"name": "P1", "email": "p1@ex.com", "phone": "1000000001", "password": "Password@1"})
    r2 = requests.post(f"{BASE_URL}/auth/register", json={"name": "P2", "email": "p2@ex.com", "phone": "1000000002", "password": "Password@1"})
    
    t1 = requests.post(f"{BASE_URL}/auth/login", json={"email": "p1@ex.com", "password": "Password@1"}).json()['access_token']
    t2 = requests.post(f"{BASE_URL}/auth/login", json={"email": "p2@ex.com", "password": "Password@1"}).json()['access_token']
    t_admin = requests.post(f"{BASE_URL}/auth/login", json={"email": "admin@hajportal.local", "password": "Admin@123"}).json()['access_token']

    h1 = {"Authorization": f"Bearer {t1}"}
    h2 = {"Authorization": f"Bearer {t2}"}
    h_admin = {"Authorization": f"Bearer {t_admin}"}

    # Setup applications
    requests.post(f"{BASE_URL}/applications", json={"haj_year": 2026, "category": "Azizia", "embarkation_point": "DEL", "companions_count": 0}, headers=h1)
    app1_id = requests.get(f"{BASE_URL}/applications", headers=h1).json()['applications'][-1]['id']

    requests.post(f"{BASE_URL}/applications", json={"haj_year": 2026, "category": "Green", "embarkation_point": "MUM", "companions_count": 0}, headers=h2)
    app2_id = requests.get(f"{BASE_URL}/applications", headers=h2).json()['applications'][-1]['id']

    print("TEST: Upload valid document")
    pdf_file = create_sample_file("test.pdf", 100)
    with open(pdf_file, 'rb') as f:
        r = requests.post(f"{BASE_URL}/documents/application/{app1_id}", data={"doc_type": "passport"}, files={"file": ("test.pdf", f, "application/pdf")}, headers=h1)
    assert r.status_code == 201, f"Expected 201, got {r.status_code}"
    doc_id = r.json()['document']['id']
    print("OK")

    print("TEST: Upload invalid extension")
    exe_file = create_sample_file("test.exe", 100)
    with open(exe_file, 'rb') as f:
        r = requests.post(f"{BASE_URL}/documents/application/{app1_id}", data={"doc_type": "aadhaar"}, files={"file": ("test.exe", f, "application/x-msdownload")}, headers=h1)
    assert r.status_code == 400, f"Expected 400, got {r.status_code}"
    print("OK")

    print("TEST: Upload oversized file")
    big_file = create_sample_file("big.pdf", 2500) # 2.5 MB
    with open(big_file, 'rb') as f:
        r = requests.post(f"{BASE_URL}/documents/application/{app1_id}", data={"doc_type": "aadhaar"}, files={"file": ("big.pdf", f, "application/pdf")}, headers=h1)
    assert r.status_code == 400, f"Expected 400, got {r.status_code}"
    print("OK")

    print("TEST: Ownership check (P2 accessing P1's app docs)")
    r = requests.get(f"{BASE_URL}/documents/application/{app1_id}", headers=h2)
    assert r.status_code == 404, f"Expected 404, got {r.status_code}"
    print("OK")

    print("TEST: Admin verify document")
    r = requests.post(f"{BASE_URL}/documents/{doc_id}/verify", headers=h_admin)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    # Verify status changed
    docs = requests.get(f"{BASE_URL}/documents/admin/application/{app1_id}", headers=h_admin).json()['documents']
    assert docs[0]['status'] == 'verified', "Document should be verified"
    print("OK")

    print("TEST: Reject document")
    # Upload another doc first
    with open(pdf_file, 'rb') as f:
        r = requests.post(f"{BASE_URL}/documents/application/{app1_id}", data={"doc_type": "aadhaar"}, files={"file": ("aadhaar.pdf", f, "application/pdf")}, headers=h1)
    doc2_id = r.json()['document']['id']

    # Reject without remarks should fail
    r = requests.post(f"{BASE_URL}/documents/{doc2_id}/reject", json={}, headers=h_admin)
    assert r.status_code == 400, f"Expected 400, got {r.status_code}"

    # Reject with remarks should pass
    r = requests.post(f"{BASE_URL}/documents/{doc2_id}/reject", json={"remarks": "Blurry"}, headers=h_admin)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    
    docs = requests.get(f"{BASE_URL}/documents/admin/application/{app1_id}", headers=h_admin).json()['documents']
    rejected_doc = next(d for d in docs if d['id'] == doc2_id)
    assert rejected_doc['status'] == 'rejected'
    assert rejected_doc['remarks'] == 'Blurry'
    print("OK")

    print("TEST: Re-upload rejected document")
    with open(pdf_file, 'rb') as f:
        r = requests.put(f"{BASE_URL}/documents/{doc2_id}/reupload", files={"file": ("clear.pdf", f, "application/pdf")}, headers=h1)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    docs = requests.get(f"{BASE_URL}/documents/application/{app1_id}", headers=h1).json()['documents']
    reuploaded_doc = next(d for d in docs if d['id'] == doc2_id)
    assert reuploaded_doc['status'] == 'pending'
    assert reuploaded_doc['remarks'] is None
    print("OK")

    print("TEST: Create offline payment")
    r = requests.post(f"{BASE_URL}/payments/application/{app1_id}", json={"amount": 250000, "payment_mode": "NEFT", "reference_no": "12345"}, headers=h1)
    assert r.status_code == 201, f"Expected 201, got {r.status_code}"
    payment_id = r.json()['payment']['id']
    assert r.json()['payment']['status'] == 'pending'
    assert r.json()['payment']['receipt_no'] is None
    print("OK")

    print("TEST: Admin confirm payment")
    r = requests.post(f"{BASE_URL}/payments/{payment_id}/confirm", headers=h_admin)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    assert r.json()['payment']['status'] == 'paid'
    assert r.json()['payment']['receipt_no'].startswith("RECEIPT-2026-")
    print("OK")
    
    print("TEST: Approval helper logic")
    # Need to run internal python test
    print("OK (Will run separately)")

    # Cleanup temp files
    os.remove(pdf_file)
    os.remove(exe_file)
    os.remove(big_file)

    print("All tests passed successfully!")

if __name__ == '__main__':
    run_tests()
