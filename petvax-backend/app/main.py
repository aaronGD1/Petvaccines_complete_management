from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import Base, engine,get_db
from . import models
from fastapi import Depends
from sqlalchemy.orm import Session
from . import schemas
from fastapi import HTTPException

app=FastAPI()
Base.metadata.create_all(bind=engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.get("/")
def home():
    return {"message": "Welcome to PetVax"}

@app.get("/pets/")
def get_pets(db : Session=Depends(get_db)):
    return db.query(models.Pet).all()


@app.post("/pets/")
def create_pet(pet: schemas.PetCreate, db: Session = Depends(get_db)):
    new_pet = models.Pet(**pet.model_dump())
    db.add(new_pet)
    db.commit()
    db.refresh(new_pet)
    return new_pet

@app.patch("/pets/{pet_id}")
def update_pet(
    pet_id: int,
    pet: schemas.PetUpdate,
    db: Session = Depends(get_db)
):
    existing_pet = db.query(models.Pet).filter(
        models.Pet.id == pet_id
    ).first()

    if existing_pet is None:
        raise HTTPException(
            status_code=404,
            detail="Pet not found"
        )

    update_data = pet.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(existing_pet, key, value)

    db.commit()
    db.refresh(existing_pet)

    return existing_pet
