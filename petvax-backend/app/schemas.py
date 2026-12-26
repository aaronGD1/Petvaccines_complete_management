from pydantic import BaseModel,Field,ConfigDict
from datetime import date
from typing import Optional

class PetBase(BaseModel):
    name : str = Field(min_length=1, max_length=50)
    species: str = Field(min_length=1, max_length=50)
    breed : str | None = Field(default=None, max_length=50)
    age : int | None =Field(default=None, ge=0)

class PetCreate(PetBase):
    pass

class PetUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=50)
    species: str | None = Field(default=None, min_length=1, max_length=50)
    breed: str | None = Field(default=None, min_length=1, max_length=50)
    age: int | None = Field(default=None, ge=0)

class VaccinationBase(BaseModel):
    vaccine_name: str = Field(min_length=1, max_length=100)
    date_administered: date
    next_due_date: date | None = None
    notes: str | None = Field(default=None, max_length=255)

class VaccinationCreate(VaccinationBase):
    pass

class VaccinationUpdate(BaseModel):
    vaccine_name: str | None = None
    date_administered: date | None = None
    next_due_date: date | None = None
    notes: str | None = None


class VaccinationOut(VaccinationBase):
    id: int
    pet_id: int

    model_config = ConfigDict(from_attributes=True)

class AppointmentBase(BaseModel):
    vet_name: str = Field(min_length=1, max_length=100)
    reason: str = Field(min_length=1, max_length=150)
    appointment_date: date
    appointment_time: str | None = Field(default=None, max_length=20)
    status: str | None = Field(default="Scheduled", max_length=30)
    notes: str | None = Field(default=None, max_length=255)


class AppointmentCreate(AppointmentBase):
    pass


class AppointmentUpdate(BaseModel):
    vet_name: str | None = Field(default=None, min_length=1, max_length=100)
    reason: str | None = Field(default=None, min_length=1, max_length=150)
    appointment_date: date | None = None
    appointment_time: str | None = Field(default=None, max_length=20)
    status: str | None = Field(default=None, max_length=30)
    notes: str | None = Field(default=None, max_length=255)


class AppointmentOut(AppointmentBase):
    id: int
    pet_id: int

    model_config = ConfigDict(from_attributes=True)

class ReminderOut(BaseModel):
    id:int
    pet_id: int
    pet_name: str
    item_type: str       # "vaccination" or "appointment"
    title: str           # vaccine_name or appointment reason
    due_date: date
    days_until_due: int  # negative = overdue, 0 = today, positive = future
    status: str          # "overdue", "due_soon", or "upcoming"
    notes: str | None = None

class UserCreate(BaseModel):
    email: str
    password: str
    username: Optional[str] = None

class UserUpdate(BaseModel):
    username: str


class UserOut(BaseModel):
    id: int
    email: str
    username: Optional[str] = None

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"