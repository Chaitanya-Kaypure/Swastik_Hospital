
from pymongo import MongoClient

MONGO_URL = "mongodb://127.0.0.1:27017"
client = MongoClient(MONGO_URL)
db = client["swastik_hospital"]
users_collection = db["users"]

def seed_user():
    username = "user123"
    password = "Pass@123"
    
    if not users_collection.find_one({"username": username}):
        users_collection.insert_one({
            "username": username,
            "password": password,
            "role": "admin",
            "login_history": []
        })
        print(f"User {username} created.")
    else:
        print(f"User {username} already exists.")

if __name__ == "__main__":
    seed_user()
