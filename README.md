# PetVax – Complete Pet Vaccination & Health Management System

PetVax is a full-stack web application designed to help pet owners manage their pets, organize vaccination records and schedules, track vet appointments, and generate AI-powered care summaries.

## Features

- **User Authentication:** Secure account registration and login so each owner's pets stay private.
- **Pet Profiles & Dynamic Dashboard:** Add and manage pets with a live Health Snapshot calculated automatically from vaccination status.
- **Vaccination Management:** Log completed, upcoming, and overdue vaccine records per pet.
- **Appointments & Google Calendar Integration:** Schedule vet visits and add them to Google Calendar in one click with pre-filled details.
- **Reminders:** Track upcoming doses and checkups so nothing is missed.
- **Global Search:** Quickly filter and jump to pets directly from the dashboard.
- **AI Care Summary:** Powered by Google Gemini to generate concise, pet-specific care and vaccination summaries.
- **Database Migrations:** Versioned schema management using Alembic.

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
- SQLAlchemy & Alembic
- Google Gemini API
- Pytest

**Database**
- SQLite

## Project Structure

```text
petvacines/
├── petvax-backend/
│   ├── alembic/
│   │   ├── versions/
│   │   └── env.py
│   ├── app/
│   │   ├── routers/
│   │   │   ├── ai.py
│   │   │   ├── appointments.py
│   │   │   ├── auth.py
│   │   │   ├── pets.py
│   │   │   ├── reminders.py
│   │   │   └── vaccinations.py
│   │   ├── auth.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   └── schemas.py
│   ├── tests/
│   │   └── test_api.py
│   ├── .env.example
│   ├── .gitignore
│   └── alembic.ini
├── petvax-frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── appointments.jsx
│   │   │   ├── reminders.jsx
│   │   │   └── vaccinations.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── AuthPage.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   └── auth.html
├── package.json
├── package-lock.json
├── requirements.txt
└── README.md
