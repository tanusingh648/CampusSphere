from pymongo import MongoClient
from dotenv import load_dotenv
import os

load_dotenv()

client = MongoClient(
    os.getenv("MONGO_URI"),
    serverSelectionTimeoutMS=5000
)

db = client["CampusSphere"]

students = db["students"]
events = db["events"]
clubs = db["clubs"]
notices = db["notices"]

client.admin.command("ping")
print("MongoDB Atlas Connected Successfully")