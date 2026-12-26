# PetVax – Pet Vaccination Management System

PetVax is a full-stack web application designed to help pet owners manage their pets and organize vaccination records and schedules.

The goal is to make pet healthcare management easier by providing a centralized platform for pet information and vaccination tracking.

## Tech Stack

**Frontend**
- React
- JavaScript
- Axios
- Vite

**Backend**
- Python
- FastAPI
- Pydantic
- SQLAlchemy

**Database**
- SQLite

## Current Features

- Add and manage pet information.
- REST API built using FastAPI.
- Database integration using SQLAlchemy.
- Pydantic-based request validation.
- React frontend.
- Frontend-to-backend API communication.

## Project Structure

```text
petvacines/
├── petvax-backend/
│   └── app/
│       ├── main.py
│       ├── database.py
│       ├── models.py
│       └── schemas.py
├── petvax-frontend/
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── styles.css
│       └── services/
│           └── api.js
├── package.json
├── package-lock.json
├── requirements.txt
└── README.md
```

## Running Locally

### Backend

```bash
cd petvax-backend
python -m venv venv
venv\Scripts\activate
pip install -r ../requirements.txt
uvicorn app.main:app --reload
```

Backend API documentation:

http://127.0.0.1:8000/docs

### Frontend

Open another terminal:

```bash
cd petvax-frontend
npm install
npm run dev
```

## Planned Improvements

- JWT-based user authentication.
- Async database operations.
- PostgreSQL support.
- Vaccine record management.
- Vaccination due-date tracking.
- Reminder notifications.
- Google Calendar integration.
- Docker containerization.

## Project Status

Under active development.

This project is being developed as a practical full-stack application to explore API development, database management, and frontend-backend integration.
