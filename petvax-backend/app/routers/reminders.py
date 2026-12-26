from datetime import date
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .. import models, schemas
from ..auth import get_current_user
from ..database import get_db

router = APIRouter(prefix="/reminders", tags=["Reminders"])


@router.get("/", response_model=list[schemas.ReminderOut])
def get_reminders(
    days_ahead: int = 30,
    include_overdue: bool = True,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    today = date.today()
    reminders: list[schemas.ReminderOut] = []

    pets = (
        db.query(models.Pet)
        .filter(models.Pet.owner_id == current_user.id)
        .all()
    )
    pet_names = {pet.id: pet.name for pet in pets}
    if not pet_names:
        return []

    def classify(days_until: int) -> str:
        if days_until < 0:
            return "overdue"
        if days_until <= 7:
            return "due_soon"
        return "upcoming"

    vaccinations = (
        db.query(models.Vaccination)
        .join(models.Pet)
        .filter(
            models.Pet.owner_id == current_user.id,
            models.Vaccination.next_due_date.isnot(None),
        )
        .all()
    )
    for vax in vaccinations:
        days_until = (vax.next_due_date - today).days
        if days_until < 0 and not include_overdue:
            continue
        if days_until > days_ahead:
            continue

        reminders.append(
            schemas.ReminderOut(
                id=vax.id,
                pet_id=vax.pet_id,
                pet_name=pet_names.get(vax.pet_id, f"Pet #{vax.pet_id}"),
                item_type="vaccination",
                title=vax.vaccine_name,
                due_date=vax.next_due_date,
                days_until_due=days_until,
                status=classify(days_until),
                notes=vax.notes,
            )
        )

    appointments = (
        db.query(models.Appointment)
        .join(models.Pet)
        .filter(
            models.Pet.owner_id == current_user.id,
            models.Appointment.status == "Scheduled",
        )
        .all()
    )
    for appt in appointments:
        days_until = (appt.appointment_date - today).days
        if days_until < 0 and not include_overdue:
            continue
        if days_until > days_ahead:
            continue

        reminders.append(
            schemas.ReminderOut(
                id=appt.id,
                pet_id=appt.pet_id,
                pet_name=pet_names.get(appt.pet_id, f"Pet #{appt.pet_id}"),
                item_type="appointment",
                title=appt.reason,
                due_date=appt.appointment_date,
                days_until_due=days_until,
                status=classify(days_until),
                notes=appt.notes or appt.vet_name,
            )
        )

    reminders.sort(key=lambda r: r.days_until_due)
    return reminders