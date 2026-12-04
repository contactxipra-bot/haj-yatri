import requests
import time

BASE_URL = "http://127.0.0.1:5000/api"

def run_tests():
    print("Starting API Tests...")
    
    # TEST 1: Register
    print("TEST 1: Register new pilgrim...")
    reg_data = {
        "name": "Test Pilgrim",
        "email": "test2@example.com",
        "phone": "9876543210",
        "password": "Test@1234"
    }
    r = requests.post(f"{BASE_URL}/auth/register", json=reg_data)
    assert r.status_code == 201, f"Expected 201, got {r.status_code}"
    print("OK: TEST 1 Passed")

    # TEST 2: Duplicate email
    print("TEST 2: Duplicate register...")
    r = requests.post(f"{BASE_URL}/auth/register", json=reg_data)
    assert r.status_code == 409, f"Expected 409, got {r.status_code}"
    print("OK: TEST 2 Passed")

    # TEST 4: Login invalid
    print("TEST 4: Login incorrect...")
    r = requests.post(f"{BASE_URL}/auth/login", json={"email": "test2@example.com", "password": "wrong"})
    assert r.status_code == 401, f"Expected 401, got {r.status_code}"
    print("OK: TEST 4 Passed")

    # TEST 3: Login correct
    print("TEST 3: Login correct...")
    r = requests.post(f"{BASE_URL}/auth/login", json={"email": "test2@example.com", "password": "Test@1234"})
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    token = r.json()['access_token']
    headers = {"Authorization": f"Bearer {token}"}
    print("OK: TEST 3 Passed")

    # TEST 5: auth/me
    print("TEST 5: /auth/me...")
    r = requests.get(f"{BASE_URL}/auth/me", headers=headers)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    print("OK: TEST 5 Passed")

    # TEST 6: GET profile
    print("TEST 6: GET /profile...")
    r = requests.get(f"{BASE_URL}/profile", headers=headers)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    print("OK: TEST 6 Passed")

    # TEST 7: PUT profile
    print("TEST 7: PUT /profile...")
    profile_data = {
        "dob": "2000-01-15",
        "gender": "Male",
        "address": "Sample Address",
        "city": "Ahmedabad",
        "state": "Gujarat",
        "pincode": "380001",
        "passport_no": "P1234567",
        "passport_expiry": "2030-12-31",
        "aadhaar_no": "123456789012",
        "emergency_contact_name": "Test Person",
        "emergency_contact_phone": "9876543211"
    }
    r = requests.put(f"{BASE_URL}/profile", json=profile_data, headers=headers)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    print("OK: TEST 7 Passed")

    # TEST 8: Create draft
    print("TEST 8: Create application draft...")
    draft_data = {
        "haj_year": 2026,
        "category": "Azizia",
        "embarkation_point": "Ahmedabad",
        "companions_count": 0
    }
    r = requests.post(f"{BASE_URL}/applications", json=draft_data, headers=headers)
    assert r.status_code == 201, f"Expected 201, got {r.status_code}"
    
    r = requests.get(f"{BASE_URL}/applications", headers=headers)
    apps = r.json()['applications']
    app_id = apps[0]['id']
    assert apps[0]['status'] == 'draft'
    assert apps[0]['application_no'] is None
    print("OK: TEST 8 Passed")

    # To test incomplete profile, let's create a new user who hasn't completed profile
    print("TEST 9: Submit with incomplete profile...")
    r2 = requests.post(f"{BASE_URL}/auth/register", json={"name": "Inc", "email": "inc2@ex.com", "phone": "1111111111", "password": "Password@1"})
    r2_login = requests.post(f"{BASE_URL}/auth/login", json={"email": "inc2@ex.com", "password": "Password@1"})
    headers2 = {"Authorization": f"Bearer {r2_login.json()['access_token']}"}
    r2_draft = requests.post(f"{BASE_URL}/applications", json=draft_data, headers=headers2)
    r2_apps = requests.get(f"{BASE_URL}/applications", headers=headers2).json()['applications']
    app2_id = r2_apps[0]['id']
    
    r_submit_fail = requests.post(f"{BASE_URL}/{app2_id}/submit", headers=headers2) # Note: path error? wait, /applications/<id>/submit
    r_submit_fail = requests.post(f"{BASE_URL}/applications/{app2_id}/submit", headers=headers2)
    assert r_submit_fail.status_code == 400, f"Expected 400, got {r_submit_fail.status_code}"
    print("OK: TEST 9 Passed")

    # TEST 10: Submit completed
    print("TEST 10: Submit completed profile application...")
    r = requests.post(f"{BASE_URL}/applications/{app_id}/submit", headers=headers)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    app_data = r.json()['application']
    assert app_data['status'] == 'submitted'
    assert 'HAJ2026' in app_data['application_no']
    print("OK: TEST 10 Passed")

    # TEST 13: Access another user's app
    print("TEST 13: Access another user's application...")
    r = requests.get(f"{BASE_URL}/applications/{app_id}", headers=headers2)
    assert r.status_code == 404, f"Expected 404, got {r.status_code}"
    print("OK: TEST 13 Passed")

    # TEST 14: Admin login
    print("TEST 14: Admin login...")
    r = requests.post(f"{BASE_URL}/auth/login", json={"email": "admin@hajportal.local", "password": "Admin@123"})
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    print("OK: TEST 14 Passed")

    # TEST 16: Health Check
    print("TEST 16: GET /health...")
    r = requests.get(f"{BASE_URL}/health")
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    print("OK: TEST 16 Passed")

    print("All API tests completed successfully!")

if __name__ == '__main__':
    run_tests()
