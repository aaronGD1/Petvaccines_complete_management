from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..auth import get_current_user
from ..database import get_db

router = APIRouter(tags=["Appointments"])


@router.get("/appointments/", response_model=list[schemas.AppointmentOut])
def get_appointments(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return (
        db.query(models.Appointment)
        .join(models.Pet)
        .filter(models.Pet.owner_id == current_user.id)
        .all()
    )


@router.post("/pets/{pet_id}/appointments/", response_model=schemas.AppointmentOut)
def create_appointment(
    pet_id: int,
    appointment: schemas.AppointmentCreate,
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

    db_appointment = models.Appointment(
        pet_id=pet_id,
        **appointment.model_dump(),
    )
    db.add(db_appointment)
    db.commit()
    db.refresh(db_appointment)
    return db_appointment


@router.patch("/appointments/{appointment_id}", response_model=schemas.AppointmentOut)
def update_appointment(
    appointment_id: int,
    appointment_update: schemas.AppointmentUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    db_appointment = (
        db.query(models.Appointment)
        .join(models.Pet)
        .filter(
            models.Appointment.id == appointment_id,
            models.Pet.owner_id == current_user.id,
        )
        .first()
    )
    if db_appointment is None:
        raise HTTPException(status_code=404, detail="Appointment not found")

    update_data = appointment_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_appointment, key, value)

    db.commit()
    db.refresh(db_appointment)
    return db_appointment


@router.delete("/appointments/{appointment_id}")
def delete_appointment(
    appointment_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    db_appointment = (
        db.query(models.Appointment)
        .join(models.Pet)
        .filter(
            models.Appointment.id == appointment_id,
            models.Pet.owner_id == current_user.id,
        )
        .first()
    )
    if db_appointment is None:
        raise HTTPException(status_code=404, detail="Appointment not found")

    db.delete(db_appointment)
    db.commit()
    return {"detail": "Appointment deleted"}