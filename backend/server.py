from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import shutil
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="UrbanWatch - Municipal Complaint Management")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Ensure upload directory exists
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

# Enums
class UserRole(str, Enum):
    CITIZEN = "citizen"
    ADMIN = "admin"
    WORKER = "worker"

class ComplaintStatus(str, Enum):
    REPORTED = "reported"
    ASSIGNED = "assigned"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    VERIFIED = "verified"

class ComplaintCategory(str, Enum):
    ROAD_MAINTENANCE = "road_maintenance"
    STREET_LIGHTING = "street_lighting"
    WATER_SUPPLY = "water_supply"
    SEWAGE = "sewage"
    GARBAGE_COLLECTION = "garbage_collection"
    PARKS_GARDENS = "parks_gardens"
    OTHER = "other"

# Pydantic Models
class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    phone: str
    name: str
    role: UserRole = UserRole.CITIZEN
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    phone: str
    name: str
    role: UserRole = UserRole.CITIZEN

class OTPRequest(BaseModel):
    phone: str

class OTPVerification(BaseModel):
    phone: str
    otp: str

class Location(BaseModel):
    latitude: float
    longitude: float
    address: str

class Complaint(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    category: ComplaintCategory
    location: Location
    photos: List[str] = []
    status: ComplaintStatus = ComplaintStatus.REPORTED
    citizen_phone: str
    citizen_name: str
    assigned_department: Optional[str] = None
    assigned_worker: Optional[str] = None
    completion_otp: Optional[str] = None
    is_anonymous: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ComplaintCreate(BaseModel):
    title: str
    description: str
    category: ComplaintCategory
    location: Location
    citizen_phone: str
    citizen_name: str
    is_anonymous: bool = False

class ComplaintUpdate(BaseModel):
    status: Optional[ComplaintStatus] = None
    assigned_department: Optional[str] = None
    assigned_worker: Optional[str] = None

class Department(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DepartmentCreate(BaseModel):
    name: str
    description: str

# Helper functions
def prepare_for_mongo(data):
    if isinstance(data, dict):
        for key, value in data.items():
            if isinstance(value, datetime):
                data[key] = value.isoformat()
            elif isinstance(value, dict):
                data[key] = prepare_for_mongo(value)
    return data

def parse_from_mongo(item):
    if isinstance(item, dict):
        for key, value in item.items():
            if isinstance(value, str) and key.endswith(('_at', 'created_at', 'updated_at')):
                try:
                    item[key] = datetime.fromisoformat(value)
                except:
                    pass
            elif isinstance(value, dict):
                item[key] = parse_from_mongo(value)
    return item

# Basic Routes
@api_router.get("/")
async def root():
    return {"message": "UrbanWatch API is running", "status": "healthy"}

# Authentication Routes
@api_router.post("/auth/request-otp")
async def request_otp(request: OTPRequest):
    # Mock OTP - in production, send via SMS
    mock_otp = "123456"
    
    # Store OTP in database (in production, use Redis with expiry)
    await db.otps.replace_one(
        {"phone": request.phone},
        {"phone": request.phone, "otp": mock_otp, "created_at": datetime.now(timezone.utc)},
        upsert=True
    )
    
    return {"message": "OTP sent successfully", "mock_otp": mock_otp}

@api_router.post("/auth/verify-otp")
async def verify_otp(verification: OTPVerification):
    # Verify OTP
    otp_record = await db.otps.find_one({"phone": verification.phone})
    if not otp_record or otp_record["otp"] != verification.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    # Check if user exists
    user = await db.users.find_one({"phone": verification.phone})
    if not user:
        # Create new citizen user
        user_data = {
            "id": str(uuid.uuid4()),
            "phone": verification.phone,
            "name": f"User {verification.phone[-4:]}",
            "role": UserRole.CITIZEN,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(user_data)
        user = user_data
    
    # Clean up OTP
    await db.otps.delete_one({"phone": verification.phone})
    
    return {
        "message": "Login successful",
        "user": {
            "id": user["id"],
            "phone": user["phone"],
            "name": user["name"],
            "role": user["role"]
        }
    }

# User Routes
@api_router.get("/users/{phone}")
async def get_user(phone: str):
    user = await db.users.find_one({"phone": phone})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# Complaint Routes
@api_router.post("/complaints", response_model=Complaint)
async def create_complaint(complaint: ComplaintCreate):
    complaint_dict = complaint.dict()
    complaint_obj = Complaint(**complaint_dict)
    complaint_data = prepare_for_mongo(complaint_obj.dict())
    await db.complaints.insert_one(complaint_data)
    return complaint_obj

@api_router.get("/complaints", response_model=List[Complaint])
async def get_complaints(citizen_phone: Optional[str] = None, status: Optional[str] = None):
    query = {}
    if citizen_phone:
        query["citizen_phone"] = citizen_phone
    if status:
        query["status"] = status
    
    complaints = await db.complaints.find(query).to_list(1000)
    return [Complaint(**parse_from_mongo(complaint)) for complaint in complaints]

@api_router.get("/complaints/{complaint_id}", response_model=Complaint)
async def get_complaint(complaint_id: str):
    complaint = await db.complaints.find_one({"id": complaint_id})
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return Complaint(**parse_from_mongo(complaint))

@api_router.put("/complaints/{complaint_id}")
async def update_complaint(complaint_id: str, update: ComplaintUpdate):
    update_data = {k: v for k, v in update.dict().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    result = await db.complaints.update_one(
        {"id": complaint_id},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Complaint not found")
    
    return {"message": "Complaint updated successfully"}

@api_router.post("/complaints/{complaint_id}/photos")
async def upload_complaint_photo(complaint_id: str, file: UploadFile = File(...)):
    # Verify complaint exists
    complaint = await db.complaints.find_one({"id": complaint_id})
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    
    # Save file
    file_extension = file.filename.split('.')[-1] if '.' in file.filename else 'jpg'
    filename = f"{complaint_id}_{uuid.uuid4().hex[:8]}.{file_extension}"
    file_path = UPLOAD_DIR / filename
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Update complaint with photo
    photo_url = f"/api/uploads/{filename}"
    await db.complaints.update_one(
        {"id": complaint_id},
        {"$push": {"photos": photo_url}}
    )
    
    return {"message": "Photo uploaded successfully", "photo_url": photo_url}

@api_router.get("/uploads/{filename}")
async def get_uploaded_file(filename: str):
    file_path = UPLOAD_DIR / filename
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(file_path)

# Department Routes
@api_router.post("/departments", response_model=Department)
async def create_department(department: DepartmentCreate):
    department_dict = department.dict()
    department_obj = Department(**department_dict)
    department_data = prepare_for_mongo(department_obj.dict())
    await db.departments.insert_one(department_data)
    return department_obj

@api_router.get("/departments", response_model=List[Department])
async def get_departments():
    departments = await db.departments.find().to_list(1000)
    return [Department(**parse_from_mongo(dept)) for dept in departments]

# Analytics Routes
@api_router.get("/analytics/dashboard")
async def get_dashboard_analytics():
    # Get complaint counts by status
    pipeline = [
        {"$group": {"_id": "$status", "count": {"$sum": 1}}}
    ]
    status_counts = await db.complaints.aggregate(pipeline).to_list(100)
    
    # Get complaint counts by category
    pipeline = [
        {"$group": {"_id": "$category", "count": {"$sum": 1}}}
    ]
    category_counts = await db.complaints.aggregate(pipeline).to_list(100)
    
    # Get total counts
    total_complaints = await db.complaints.count_documents({})
    total_users = await db.users.count_documents({})
    
    return {
        "total_complaints": total_complaints,
        "total_users": total_users,
        "status_distribution": {item["_id"]: item["count"] for item in status_counts},
        "category_distribution": {item["_id"]: item["count"] for item in category_counts}
    }

# Initialize default departments
@api_router.post("/init")
async def initialize_system():
    # Check if departments already exist
    dept_count = await db.departments.count_documents({})
    if dept_count > 0:
        return {"message": "System already initialized"}
    
    # Create default departments
    default_departments = [
        {"name": "Road Maintenance", "description": "Handles potholes, road repairs, and street maintenance"},
        {"name": "Street Lighting", "description": "Manages streetlight repairs and installations"},
        {"name": "Water Supply", "description": "Handles water supply issues and pipe repairs"},
        {"name": "Sewage Management", "description": "Manages sewage and drainage issues"},
        {"name": "Waste Management", "description": "Handles garbage collection and waste disposal"},
        {"name": "Parks & Recreation", "description": "Maintains parks, gardens, and recreational areas"}
    ]
    
    for dept_data in default_departments:
        dept = Department(**dept_data)
        await db.departments.insert_one(prepare_for_mongo(dept.dict()))
    
    # Create admin user
    admin_user = {
        "id": str(uuid.uuid4()),
        "phone": "9999999999",
        "name": "System Admin",
        "role": UserRole.ADMIN,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(admin_user)
    
    return {"message": "System initialized successfully", "admin_phone": "9999999999"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
