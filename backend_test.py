import requests
import sys
import json
from datetime import datetime

class UrbanWatchAPITester:
    def __init__(self, base_url="https://urbanwatch.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.test_results = []

    def log_test(self, name, success, details="", expected_status=None, actual_status=None):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
            self.failed_tests.append({
                "test": name,
                "error": details,
                "expected_status": expected_status,
                "actual_status": actual_status
            })
        
        self.test_results.append({
            "test_name": name,
            "status": "PASSED" if success else "FAILED",
            "details": details,
            "timestamp": datetime.now().isoformat()
        })

    def test_api_health(self):
        """Test basic API health"""
        try:
            response = requests.get(f"{self.api_url}/", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Message: {data.get('message', 'N/A')}"
            self.log_test("API Health Check", success, details, 200, response.status_code)
            return success
        except Exception as e:
            self.log_test("API Health Check", False, f"Connection error: {str(e)}")
            return False

    def test_system_initialization(self):
        """Test system initialization"""
        try:
            response = requests.post(f"{self.api_url}/init", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Message: {data.get('message', 'N/A')}"
            self.log_test("System Initialization", success, details, 200, response.status_code)
            return success, response.json() if success else {}
        except Exception as e:
            self.log_test("System Initialization", False, f"Error: {str(e)}")
            return False, {}

    def test_otp_request(self, phone="9876543210"):
        """Test OTP request"""
        try:
            payload = {"phone": phone}
            response = requests.post(f"{self.api_url}/auth/request-otp", json=payload, timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Mock OTP: {data.get('mock_otp', 'N/A')}"
            self.log_test("OTP Request", success, details, 200, response.status_code)
            return success, response.json() if success else {}
        except Exception as e:
            self.log_test("OTP Request", False, f"Error: {str(e)}")
            return False, {}

    def test_otp_verification(self, phone="9876543210", otp="123456"):
        """Test OTP verification"""
        try:
            payload = {"phone": phone, "otp": otp}
            response = requests.post(f"{self.api_url}/auth/verify-otp", json=payload, timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", User: {data.get('user', {}).get('name', 'N/A')}"
            self.log_test("OTP Verification", success, details, 200, response.status_code)
            return success, response.json() if success else {}
        except Exception as e:
            self.log_test("OTP Verification", False, f"Error: {str(e)}")
            return False, {}

    def test_admin_login(self):
        """Test admin login with default admin account"""
        try:
            # First request OTP for admin
            otp_success, otp_data = self.test_otp_request("9999999999")
            if not otp_success:
                return False, {}
            
            # Then verify OTP
            verify_success, verify_data = self.test_otp_verification("9999999999", "123456")
            if verify_success:
                user = verify_data.get('user', {})
                is_admin = user.get('role') == 'admin'
                self.log_test("Admin Login", is_admin, f"Role: {user.get('role', 'N/A')}")
                return is_admin, verify_data
            return False, {}
        except Exception as e:
            self.log_test("Admin Login", False, f"Error: {str(e)}")
            return False, {}

    def test_departments_api(self):
        """Test departments API"""
        try:
            response = requests.get(f"{self.api_url}/departments", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Count: {len(data)} departments"
            self.log_test("Get Departments", success, details, 200, response.status_code)
            return success, response.json() if success else []
        except Exception as e:
            self.log_test("Get Departments", False, f"Error: {str(e)}")
            return False, []

    def test_create_complaint(self, user_phone="9876543210", user_name="Test User"):
        """Test complaint creation"""
        try:
            payload = {
                "title": "Test Road Pothole",
                "description": "Large pothole on Main Street causing traffic issues",
                "category": "road_maintenance",
                "location": {
                    "latitude": 12.9716,
                    "longitude": 77.5946,
                    "address": "Main Street, Test City"
                },
                "citizen_phone": user_phone,
                "citizen_name": user_name,
                "is_anonymous": False
            }
            response = requests.post(f"{self.api_url}/complaints", json=payload, timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", ID: {data.get('id', 'N/A')[:8]}"
            self.log_test("Create Complaint", success, details, 200, response.status_code)
            return success, response.json() if success else {}
        except Exception as e:
            self.log_test("Create Complaint", False, f"Error: {str(e)}")
            return False, {}

    def test_get_complaints(self):
        """Test getting all complaints"""
        try:
            response = requests.get(f"{self.api_url}/complaints", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Count: {len(data)} complaints"
            self.log_test("Get All Complaints", success, details, 200, response.status_code)
            return success, response.json() if success else []
        except Exception as e:
            self.log_test("Get All Complaints", False, f"Error: {str(e)}")
            return False, []

    def test_get_complaint_by_id(self, complaint_id):
        """Test getting specific complaint by ID"""
        try:
            response = requests.get(f"{self.api_url}/complaints/{complaint_id}", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Title: {data.get('title', 'N/A')}"
            self.log_test("Get Complaint by ID", success, details, 200, response.status_code)
            return success, response.json() if success else {}
        except Exception as e:
            self.log_test("Get Complaint by ID", False, f"Error: {str(e)}")
            return False, {}

    def test_update_complaint(self, complaint_id):
        """Test updating complaint status"""
        try:
            payload = {
                "status": "assigned",
                "assigned_department": "Road Maintenance"
            }
            response = requests.put(f"{self.api_url}/complaints/{complaint_id}", json=payload, timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Message: {data.get('message', 'N/A')}"
            self.log_test("Update Complaint", success, details, 200, response.status_code)
            return success
        except Exception as e:
            self.log_test("Update Complaint", False, f"Error: {str(e)}")
            return False

    def test_analytics_dashboard(self):
        """Test analytics dashboard API"""
        try:
            response = requests.get(f"{self.api_url}/analytics/dashboard", timeout=10)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Total Complaints: {data.get('total_complaints', 0)}, Total Users: {data.get('total_users', 0)}"
            self.log_test("Analytics Dashboard", success, details, 200, response.status_code)
            return success, response.json() if success else {}
        except Exception as e:
            self.log_test("Analytics Dashboard", False, f"Error: {str(e)}")
            return False, {}

    def run_comprehensive_test(self):
        """Run all tests in sequence"""
        print("🚀 Starting UrbanWatch API Comprehensive Testing...")
        print("=" * 60)

        # Test 1: API Health
        if not self.test_api_health():
            print("❌ API is not accessible. Stopping tests.")
            return self.generate_report()

        # Test 2: System Initialization
        init_success, init_data = self.test_system_initialization()

        # Test 3: Authentication Flow
        otp_success, otp_data = self.test_otp_request()
        if otp_success:
            verify_success, verify_data = self.test_otp_verification()

        # Test 4: Admin Login
        admin_success, admin_data = self.test_admin_login()

        # Test 5: Departments
        dept_success, departments = self.test_departments_api()

        # Test 6: Complaint CRUD Operations
        complaint_success, complaint_data = self.test_create_complaint()
        
        if complaint_success:
            complaint_id = complaint_data.get('id')
            if complaint_id:
                # Test getting the created complaint
                self.test_get_complaint_by_id(complaint_id)
                # Test updating the complaint
                self.test_update_complaint(complaint_id)

        # Test 7: Get all complaints
        self.test_get_complaints()

        # Test 8: Analytics
        self.test_analytics_dashboard()

        return self.generate_report()

    def generate_report(self):
        """Generate final test report"""
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {len(self.failed_tests)}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%" if self.tests_run > 0 else "0%")

        if self.failed_tests:
            print("\n❌ FAILED TESTS:")
            for failure in self.failed_tests:
                print(f"  • {failure['test']}: {failure['error']}")

        return {
            "total_tests": self.tests_run,
            "passed_tests": self.tests_passed,
            "failed_tests": len(self.failed_tests),
            "success_rate": (self.tests_passed/self.tests_run*100) if self.tests_run > 0 else 0,
            "failures": self.failed_tests,
            "detailed_results": self.test_results
        }

def main():
    tester = UrbanWatchAPITester()
    results = tester.run_comprehensive_test()
    
    # Return appropriate exit code
    return 0 if results["failed_tests"] == 0 else 1

if __name__ == "__main__":
    sys.exit(main())