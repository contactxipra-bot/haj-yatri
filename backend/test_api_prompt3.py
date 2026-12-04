import requests
import os

BASE_URL = "http://127.0.0.1:5000/api"

def create_sample_file(filename, size_kb=1):
    with open(filename, 'wb') as f:
        f.write(os.urandom(size_kb * 1024))
    return filename

def run_tests():
    print("Starting Prompt 3 API Tests...")

    # 1. Setup users and auth
    r = requests.post(f"{BASE_URL}/auth/register", json={"name": "P3", "email": "p3@ex.com", "phone": "1000000003", "password": "Password@1"})
    t3 = requests.post(f"{BASE_URL}/auth/login", json={"email": "p3@ex.com", "password": "Password@1"}).json()['access_token']
    t_admin = requests.post(f"{BASE_URL}/auth/login", json={"email": "admin@hajportal.local", "password": "Admin@123"}).json()['access_token']
    
    h3 = {"Authorization": f"Bearer {t3}"}
    h_admin = {"Authorization": f"Bearer {t_admin}"}

    # Complete Profile
    requests.put(f"{BASE_URL}/profile", json={
        "dob": "1990-01-01", "gender": "male", "address": "Test", "city": "Test", "state": "Test",
        "pincode": "123456", "passport_no": "PASS123", "passport_expiry": "2030-01-01",
        "aadhaar_no": "123456789012", "emergency_contact_name": "Test", "emergency_contact_phone": "0987654321"
    }, headers=h3)

    # Create Application
    requests.post(f"{BASE_URL}/applications", json={"haj_year": 2026, "category": "Azizia", "embarkation_point": "DEL", "companions_count": 0}, headers=h3)
    app_id = requests.get(f"{BASE_URL}/applications", headers=h3).json()['applications'][-1]['id']

    # Submit Application
    requests.post(f"{BASE_URL}/applications/{app_id}/submit", headers=h3)

    print("TEST: Admin sees submitted application")
    r = requests.get(f"{BASE_URL}/admin/applications?status=submitted", headers=h_admin)
    assert any(a['id'] == app_id for a in r.json()['applications']), "Admin should see submitted application"
    print("OK")

    print("TEST: Move to under_review")
    r = requests.post(f"{BASE_URL}/admin/applications/{app_id}/review", headers=h_admin)
    assert r.status_code == 200, "Should move to under review"
    print("OK")

    # Upload all 4 docs
    pdf_file = create_sample_file("test.pdf", 100)
    for dtype in ['passport', 'aadhaar', 'photo', 'medical_certificate']:
        with open(pdf_file, 'rb') as f:
            res = requests.post(f"{BASE_URL}/documents/application/{app_id}", data={"doc_type": dtype}, files={"file": ("test.pdf", f, "application/pdf")}, headers=h3)
            doc_id = res.json()['document']['id']
            requests.post(f"{BASE_URL}/documents/{doc_id}/verify", headers=h_admin)
    
    # Upload payment
    r = requests.post(f"{BASE_URL}/payments/application/{app_id}", json={"amount": 250000, "payment_mode": "NEFT", "reference_no": "REF123"}, headers=h3)
    pay_id = r.json()['payment']['id']
    
    # Block approval if payment pending
    print("TEST: Approve blocked if payment not paid")
    r = requests.post(f"{BASE_URL}/admin/applications/{app_id}/approve", json={"remarks": "test"}, headers=h_admin)
    print(r.status_code, r.text)
    assert r.status_code == 400, "Should block approval"
    print("OK")

    # Admin confirms payment
    rc = requests.post(f"{BASE_URL}/payments/{pay_id}/confirm", headers=h_admin)
    print("Confirm Payment Status:", rc.status_code, rc.text)

    print("TEST: Approve application")
    r = requests.post(f"{BASE_URL}/admin/applications/{app_id}/approve", json={"remarks": "Looks good"}, headers=h_admin)
    assert r.status_code == 200, "Should approve"
    assert r.json()['application']['status'] == 'approved'
    print("OK")

    print("TEST: Allocate accommodation")
    r = requests.post(f"{BASE_URL}/accommodation/application/{app_id}", json={
        "building_name": "Azizia A", "room_no": "101", "city": "Makkah", 
        "check_in_date": "2026-06-01", "check_out_date": "2026-06-20"
    }, headers=h_admin)
    assert r.status_code == 201, "Should allocate accommodation"
    
    # Duplicate block
    r = requests.post(f"{BASE_URL}/accommodation/application/{app_id}", json={
        "building_name": "Azizia A", "room_no": "101", "city": "Makkah", 
        "check_in_date": "2026-06-01", "check_out_date": "2026-06-20"
    }, headers=h_admin)
    assert r.status_code == 409, "Should block duplicate accommodation"
    print("OK")

    print("TEST: Allocate transport")
    r = requests.post(f"{BASE_URL}/transport/application/{app_id}", json={
        "mode": "flight", "carrier_name": "Air India", "pnr_no": "12345",
        "from_location": "DEL", "to_location": "JED", "departure_datetime": "2026-05-30T10:00:00"
    }, headers=h_admin)
    assert r.status_code == 201, "Should allocate transport"
    print("OK")

    print("TEST: Pilgrim journey status")
    r = requests.get(f"{BASE_URL}/journey", headers=h3)
    stages = r.json()['stages']
    import pprint
    pprint.pprint(stages)
    assert all(s['status'] == 'completed' for s in stages), f"All stages should be completed. Got: {stages}"
    print("OK")

    print("TEST: Admin broadcast")
    r = requests.post(f"{BASE_URL}/notifications/broadcast", json={"title": "Test Broadcast", "message": "Broadcast Message"}, headers=h_admin)
    assert r.status_code == 201, "Should send broadcast"
    print("OK")

    print("TEST: Pilgrim unread notifications")
    r = requests.get(f"{BASE_URL}/notifications/unread-count", headers=h3)
    assert r.json()['unread_count'] > 0, "Should have unread notifications"
    
    n_id = requests.get(f"{BASE_URL}/notifications", headers=h3).json()['notifications'][0]['id']
    requests.post(f"{BASE_URL}/notifications/{n_id}/read", headers=h3)
    print("OK")

    print("TEST: Admin Dashboard stats")
    r = requests.get(f"{BASE_URL}/admin/dashboard/stats", headers=h_admin)
    assert r.status_code == 200
    assert r.json()['approved'] >= 1
    assert r.json()['verified_documents'] >= 4
    print("OK")

    print("TEST: Admin Reports")
    assert requests.get(f"{BASE_URL}/admin/reports/applications", headers=h_admin).status_code == 200
    assert requests.get(f"{BASE_URL}/admin/reports/payments", headers=h_admin).status_code == 200
    assert requests.get(f"{BASE_URL}/admin/reports/documents", headers=h_admin).status_code == 200
    print("OK")

    print("TEST: Security / Pilgrim cannot access Admin APIs")
    assert requests.get(f"{BASE_URL}/admin/applications", headers=h3).status_code == 403
    assert requests.post(f"{BASE_URL}/notifications/broadcast", json={"title": "T", "message": "M"}, headers=h3).status_code == 403
    assert requests.post(f"{BASE_URL}/accommodation/application/{app_id}", json={}, headers=h3).status_code == 403
    print("OK")

    os.remove(pdf_file)
    print("All tests passed successfully!")

if __name__ == '__main__':
    run_tests()
