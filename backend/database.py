from pymongo import MongoClient

# Single global Mongo client
client = MongoClient("mongodb://localhost:27017/")


# Select database
db = client["swastik_hospital"]

# Collections
# Collections
users_collection = db["users"]
patients_collection = db["patients"]
opd_collection = db["opd"]
ipd_collection = db["ipd"]
doctors_collection = db["doctors"]
appointments_collection = db["appointments"]
psychiatric_consultations_collection = db["psychiatric_consultations"]
rehab_collection = db["rehab"]
documents_collection = db["documents"]

