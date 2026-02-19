
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient

MONGO_URL = "mongodb://127.0.0.1:27017"
client = AsyncIOMotorClient(MONGO_URL)
db = client["swastik_hospital"]

async def seed():
    # Seed Doctors
    doctors = db["doctors"]
    if await doctors.count_documents({}) == 0:
        await doctors.insert_many([
            {
                "name": "Dr. P. M. Chougule",
                "qualification": "M.D. Psychological Med., D.P.M."
            },
            {
                "name": "Dr. Nikhil Chougule",
                "qualification": "M.D. Psychiatry (Mumbai), M.D. Medicine (Russia)"
            }
        ])
        print("Doctors seeded")
    else:
        print("Doctors already exist")

if __name__ == "__main__":
    asyncio.run(seed())
