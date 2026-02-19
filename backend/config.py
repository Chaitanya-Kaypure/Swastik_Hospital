
import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    PROJECT_NAME: str = "Swastik Hospital"
    PROJECT_VERSION: str = "1.0.0"
    MONGO_URL: str = os.getenv("MONGO_URL", "mongodb://localhost:27017/")
    DATABASE_NAME: str = "swastik_hospital"

settings = Settings()
