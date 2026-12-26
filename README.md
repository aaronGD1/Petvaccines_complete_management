# 🐾 PetVax – Pet Vaccination & Health Management System

PetVax is a full-stack web application designed to simplify pet healthcare management. It helps pet owners maintain pet profiles, organize vaccination records, monitor upcoming doses, manage veterinary appointments, and generate AI-powered pet care summaries.

The goal is to provide a centralized platform where pet owners can keep track of their pets' healthcare needs and avoid missing important vaccinations or veterinary checkups.

## ✨ Features

- **User Authentication** – Registration and login functionality to keep individual pet records private.
- **Pet Management** – Create and manage pet profiles with essential information.
- **Dynamic Dashboard** – Health snapshot displaying vaccination status and relevant pet information.
- **Vaccination Management** – Record completed, upcoming, and overdue vaccinations.
- **Appointment Management** – Schedule and manage veterinary appointments.
- **Google Calendar Integration** – Add veterinary appointments to Google Calendar with pre-filled event details.
- **Reminders** – Monitor upcoming vaccinations and veterinary checkups.
- **Global Search** – Quickly search and navigate between pet profiles.
- **AI Care Summary** – Google Gemini-powered summaries providing pet-specific healthcare and vaccination information.
- **Database Migrations** – Manage database schema changes using Alembic.

## 🛠️ Tech Stack

| Component | Technologies |
|---|---|
| Frontend | React, JavaScript, Axios, Vite |
| Backend | Python, FastAPI |
| Data Validation | Pydantic |
| ORM | SQLAlchemy |
| Database | SQLite |
| Migrations | Alembic |
| AI Integration | Google Gemini API |
| Testing | Pytest |
| API Communication | REST API |

## 📁 Project Structure

```text
petvacines/
│
├── petvax-backend/
│   ├── alembic/
│   │   ├── versions/
│   │   └── env.py
│   │
│   ├── app/
│   │   ├── routers/
│   │   │   ├── ai.py
│   │   │   ├── appointments.py
│   │   │   ├── auth.py
│   │   │   ├── pets.py
│   │   │   ├── reminders.py
│   │   │   └── vaccinations.py
│   │   │
│   │   ├── auth.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   └── schemas.py
│   │
│   ├── tests/
│   │   └── test_api.py
│   │
│   ├── .env.example
│   ├── .gitignore
│   └── alembic.ini
│
├── petvax-frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── appointments.jsx
│   │   │   ├── reminders.jsx
│   │   │   └── vaccinations.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx
│   │   ├── AuthPage.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   │
│   └── auth.html
│
├── package.json
├── package-lock.json
├── requirements.txt
└── README.md
```

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have the following installed:

- Python 3.10+
- Node.js and npm
- Git
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/aaronGD1/Petvaccines_complete_management.git
cd Petvaccines_complete_management
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd petvax-backend
```

Create and activate a virtual environment:

```powershell
python -m venv venv
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r ../requirements.txt
```

### 3. Environment Configuration

Create a `.env` file inside `petvax-backend/` using `.env.example`.

Add your API key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Never commit your actual API key or other secrets to GitHub.

### 4. Database Setup

Run database migrations:

```bash
alembic upgrade head
```

### 5. Start the Backend Server

```bash
uvicorn app.main:app --reload
```

Backend API will be available at:

`http://127.0.0.1:8000`

FastAPI interactive API documentation:

`http://127.0.0.1:8000/docs`

### 6. Frontend Setup

Open a new terminal and navigate to the frontend:

```bash
cd petvax-frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🧠 AI Integration

PetVax integrates Google's Gemini API to generate concise, pet-specific care summaries.

The AI functionality is intended to help pet owners understand relevant vaccination and healthcare information in a more accessible format.

AI-generated information should complement, not replace, advice from a qualified veterinarian.

## 🗄️ Database

PetVax currently uses SQLite for persistent data storage.

SQLAlchemy provides database interaction, while Alembic handles version-controlled database schema migrations.

## 🚀 Future Improvements

- Asynchronous database operations.
- PostgreSQL database support.
- Automated email and SMS notifications.
- Docker and Docker Compose deployment.
- Improved authentication and security.
- Expanded pet health tracking and reporting.

## 🎯 Project Objective

PetVax aims to reduce the effort involved in managing pet healthcare by bringing pet profiles, vaccination schedules, veterinary appointments, reminders, and AI-assisted care summaries into one application.

It demonstrates full-stack application development, REST API integration, database management, third-party API integration, and modern frontend development.

## 👨‍💻 Author

**Aaron Dsouza**

GitHub: [aaronGD1](https://github.com/aaronGD1)

---

*PetVax – Making pet healthcare management simpler and more organized. 🐾*
