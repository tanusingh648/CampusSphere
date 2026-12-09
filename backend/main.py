from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from database import students, events, clubs, notices

app = FastAPI(title="CampusSphere API")

class Student(BaseModel):
    roll_no: int
    name: str
    branch: str
    year: int
    marks: float
    skills: list[str]

@app.get("/")
def home():
    return {"message": "Welcome to CampusSphere"}

@app.get("/students")
def get_students():
    return list(students.find({}, {"_id": 0}))

@app.get("/events")
def get_events():
    return list(events.find({}, {"_id": 0}))

@app.get("/clubs")
def get_clubs():
    return list(clubs.find({}, {"_id": 0}))

@app.get("/notices")
def get_notices():
    return list(notices.find({}, {"_id": 0}))

@app.get("/dashboard")
def dashboard():
    return {
        "students": students.count_documents({}),
        "events": events.count_documents({}),
        "clubs": clubs.count_documents({}),
        "notices": notices.count_documents({})
    }

@app.post("/students")
def add_student(student: Student):
    if students.find_one({"roll_no": student.roll_no}):
        raise HTTPException(
            status_code=409,
            detail="Student already exists"
        )

    students.insert_one(student.model_dump())
    return {"message": "Student added successfully"}

@app.get("/students/{roll_no}")
def get_student(roll_no: int):
    student = students.find_one(
        {"roll_no": roll_no},
        {"_id": 0}
    )

    if student is None:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    return student

@app.put("/students/{roll_no}")
def update_student(roll_no: int, marks: float):
    result = students.update_one(
        {"roll_no": roll_no},
        {"$set": {"marks": marks}}
    )

    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    return {"message": "Marks updated successfully"}

@app.delete("/students/{roll_no}")
def delete_student(roll_no: int):
    result = students.delete_one({"roll_no": roll_no})

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Student not found"
        )

    return {"message": "Student deleted successfully"}

from fastapi.staticfiles import StaticFiles
from pathlib import Path

frontend_path = Path(__file__).resolve().parent.parent / "frontend"

app.mount(
    "/app",
    StaticFiles(directory=frontend_path, html=True),
    name="frontend"
)
