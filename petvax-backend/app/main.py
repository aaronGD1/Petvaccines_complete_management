from dotenv import load_dotenv
load_dotenv()  # Must be at the top, BEFORE importing routers

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine
from .routers import appointments, pets, reminders, vaccinations, auth
from .routers import ai

app = FastAPI(title="PetVax API")
Base.metadata.create_all(bind=engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(pets.router)
app.include_router(vaccinations.router)
app.include_router(appointments.router)
app.include_router(reminders.router)
app.include_router(auth.router)
app.include_router(ai.router)

@app.get("/")
def home():
    return {"message": "Welcome to PetVax"}