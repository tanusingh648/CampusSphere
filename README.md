# CampusSphere

A full-stack campus management system built using Python,
FastAPI, MongoDB, HTML, CSS and JavaScript.

## Features

- Interactive campus dashboard
- Student CRUD operations
- Student search and marks management
- Event registration and cancellation
- Club membership management
- Branch-wise academic analytics
- Dynamic data visualization
- Database schema validation and indexing

## Tech Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Python, FastAPI
- Database: MongoDB
- Database Driver: PyMongo
- API Testing: Swagger UI

## MongoDB Concepts Implemented

- CRUD Operations
- BSON Documents
- Query Operators
- Array Operators
- Aggregation Pipelines
- Lookup, Group, Project, Unwind and Facet
- Unique and Compound Indexes
- Query Optimization
- Schema Validation

## Project Structure

CampusSphere/
    backend/
        main.py
        database.py
        requirements.txt
    frontend/
        index.html
        style.css
        script.js

## Run Locally

Install MongoDB and ensure it is running on port 27017.

Create the CampusSphere database and its four collections:
students, events, clubs and notices.

From the backend directory, run:

    pip install -r requirements.txt
    python -m uvicorn main:app --reload

Dashboard: http://127.0.0.1:8000/app/

API Documentation: http://127.0.0.1:8000/docs

## Limitations

This is a local educational project.
Authentication and production deployment are not implemented.
Sample data, indexes and database validation require separate setup.

## Developer

Tanu Singh
Artificial Intelligence and Machine Learning
