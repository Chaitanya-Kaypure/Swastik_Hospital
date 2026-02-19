
from fastapi import APIRouter
from datetime import datetime
from database import users_collection

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

@router.post("/login")
def login(data: dict):
    username = data.get("username")
    password = data.get("password")

    if not username or not password:
         return {"success": False, "message": "Missing credentials"}

    # Find user in MongoDB (Synchronous)
    user = users_collection.find_one({"username": username})
    
    if user and user.get("password") == password:
        # Push login timestamp
        users_collection.update_one(
            {"_id": user["_id"]},
            {"$push": {"login_history": datetime.utcnow()}}
        )
        return {"success": True, "message": "Login successful"}
    
    return {"success": False, "message": "Invalid credentials"}
