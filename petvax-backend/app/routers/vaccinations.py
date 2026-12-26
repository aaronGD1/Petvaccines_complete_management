from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..auth import get_current_user
from ..database import get_db

router = APIRouter(tags=["Vaccinations"])


@router.post("/pets/{pet_id}/vaccinations/", response_model=schemas.VaccinationOut)
def create_vaccination(
    pet_id: int,
    vaccination: schemas.VaccinationCreate,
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

    db_vaccination = models.Vaccination(
        pet_id=pet_id,
        **vaccination.model_dump(),
    )
    db.add(db_vaccination)
    db.commit()
    db.refresh(db_vaccination)
    return db_vaccination


@router.get("/vaccinations/", response_model=list[schemas.VaccinationOut])
def get_vaccinations(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return (
        db.query(models.Vaccination)
        .join(models.Pet)
        .filter(models.Pet.owner_id == current_user.id)
        .all()
    )


@router.get("/pets/{pet_id}/vaccinations/", response_model=list[schemas.VaccinationOut])
def get_pet_vaccinations(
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

    return (
        db.query(models.Vaccination)
        .filter(models.Vaccination.pet_id == pet_id)
        .all()
    )


@router.patch("/vaccinations/{vaccination_id}", response_model=schemas.VaccinationOut)
def update_vaccination(
    vaccination_id: int,
    vaccination_update: schemas.VaccinationUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    db_vaccination = (
        db.query(models.Vaccination)
        .join(models.Pet)
        .filter(
            models.Vaccination.id == vaccination_id,
            models.Pet.owner_id == current_user.id,
        )
        .first()
    )
    if db_vaccination is None:
        raise HTTPException(status_code=404, detail="Vaccination not found")

    update_data = vaccination_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_vaccination, key, value)

    db.commit()
    db.refresh(db_vaccination)
    return db_vaccination


@router.delete("/vaccinations/{vaccination_id}")
def delete_vaccination(
    vaccination_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    db_vaccination = (
        db.query(models.Vaccination)
        .join(models.Pet)
        .filter(
            models.Vaccination.id == vaccination_id,
            models.Pet.owner_id == current_user.id,
        )
        .first()
    )
    if db_vaccination is None:
        raise HTTPException(status_code=404, detail="Vaccination not found")

    db.delete(db_vaccination)
    db.commit()
    return {"detail": "Vaccination deleted"}