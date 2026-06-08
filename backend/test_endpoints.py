import requests

BASE_URL = 'http://localhost:8000/api'

def test_api():
    print("Testing Login...")
    resp = requests.post(f"{BASE_URL}/auth/auth/login/", json={
        "email": "manager@naqrah.com",
        "password": "password123"
    })
    if resp.status_code != 200:
        print(f"Login failed: {resp.status_code}")
        with open("error.html", "w", encoding="utf-8") as f:
            f.write(resp.text)
        return
    
    token = resp.json().get('access')
    headers = {"Authorization": f"Bearer {token}"}
    print("Login successful. Running API tests...")
    
    endpoints_to_test = [
        "/auth/auth/me/",
        "/hr/dashboard/stats/",
        "/finance/dashboard/stats/",
        "/inventory/dashboard/stats/",
        "/manager/dashboard/stats/"
    ]
    
    all_success = True
    for ep in endpoints_to_test:
        r = requests.get(f"{BASE_URL}{ep}", headers=headers)
        if r.status_code == 200:
            print(f"[OK] {ep}")
        else:
            print(f"[FAIL] {ep} -> {r.status_code} {r.text[:200]}")
            all_success = False
            
    if all_success:
        print("All API tests passed!")
    else:
        print("Some tests failed.")

if __name__ == "__main__":
    test_api()
