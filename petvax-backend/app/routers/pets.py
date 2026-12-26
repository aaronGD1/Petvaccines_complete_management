from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..auth import get_current_user
from ..database import get_db

router = APIRouter(prefix="/pets", tags=["Pets"])


@router.get("/")
def get_pets(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return (
        db.query(models.Pet)
        .filter(models.Pet.owner_id == current_user.id)
        .all()
    )


@router.post("/")
def create_pet(
    pet: schemas.PetCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    new_pet = models.Pet(**pet.model_dump(), owner_id=current_user.id)
    db.add(new_pet)
    db.commit()
    db.refresh(new_pet)
    return new_pet


@router.patch("/{pet_id}")
def update_pet(
    pet_id: int,
    pet: schemas.PetUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    existing_pet = (
        db.query(models.Pet)
        .filter(models.Pet.id == pet_id, models.Pet.owner_id == current_user.id)
        .first()
    )
    if existing_pet is None:
        raise HTTPException(status_code=404, detail="Pet not found")

    update_data = pet.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(existing_pet, key, value)

    db.commit()
    db.refresh(existing_pet)
    return existing_pet


@router.delete("/{pet_id}")
def delete_pet(
    pet_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    pet = (
        db.query(models.Pet)
        .filter(models.Pet.id == pet_id, models.Pet.owner_id == current_user.id)
        .first()
    )
    if pet is None:
        raise HTTPException(status_code=404, detail="Pet not found")
    db.delete(pet)
    db.commit()
    return {"message": f"Pet {pet_id} deleted"}