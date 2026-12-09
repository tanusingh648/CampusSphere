from pymongo import MongoClient

client = MongoClient(
        "mongodb://localhost:27017/",
         serverSelectionTimeoutMS=5000
)
db = client["CampusSphere"]

students = db["students"]
events = db["events"]
clubs = db["clubs"]
notices = db["notices"]

client.admin.command("ping")
print("MongoDB Connected Successfully")

