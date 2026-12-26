from datetime import date, timedelta
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base, get_db
from app.main import app

# Use a separate SQLite database for tests so real data stays untouched
TEST_DATABASE_URL = "sqlite:///./test_petvax.db"
engine = create_engine(
    TEST_DATABASE_URL, connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db


@pytest.fixture(autouse=True)
def setup_and_teardown_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


client = TestClient(app)


def test_home():
    res = client.get("/")
    assert res.status_code == 200
    assert res.json() == {"message": "Welcome to PetVax"}


def test_pet_crud():
    # Create
    res = client.post(
        "/pets/",
        json={"name": "Bruno", "species": "Dog", "breed": "Labrador", "age": 3},
    )
    assert res.status_code == 200
    pet = res.json()
    assert pet["name"] == "Bruno"
    pet_id = pet["id"]

    # Read
    res = client.get("/pets/")
    assert res.status_code == 200
    assert len(res.json()) == 1

    # Update (PATCH)
    res = client.patch(f"/pets/{pet_id}", json={"age": 4})
    assert res.status_code == 200
    assert res.json()["age"] == 4

    # Delete
    res = client.delete(f"/pets/{pet_id}")
    assert res.status_code == 200
    assert client.get("/pets/").json() == []


def test_pet_not_found():
    assert client.patch("/pets/999", json={"age": 2}).status_code == 404
    assert client.delete("/pets/999").status_code == 404


def test_vaccination_and_appointment_crud():
    pet_id = client.post(
        "/pets/", json={"name": "Milo", "species": "Cat"}
    ).json()["id"]

    today = date.today()

    # Create Vaccination
    vax_res = client.post(
        f"/pets/{pet_id}/vaccinations/",
        json={
            "vaccine_name": "Rabies",
            "date_administered": str(today - timedelta(days=360)),
            "next_due_date": str(today + timedelta(days=5)),
        },
    )
    assert vax_res.status_code == 200
    vax_id = vax_res.json()["id"]

    # Create Appointment
    appt_res = client.post(
        f"/pets/{pet_id}/appointments/",
        json={
            "vet_name": "Dr. Sharma",
            "reason": "Annual Checkup",
            "appointment_date": str(today + timedelta(days=10)),
            "status": "Scheduled",
        },
    )
    assert appt_res.status_code == 200
    appt_id = appt_res.json()["id"]

    # Cleanup / Delete
    assert client.delete(f"/vaccinations/{vax_id}").status_code == 200
    assert client.delete(f"/appointments/{appt_id}").status_code == 200


def test_reminders_classification_and_filters():
    pet_id = client.post(
        "/pets/", json={"name": "Luna", "species": "Dog"}
    ).json()["id"]
    today = date.today()

    # Overdue vaccination (-2 days)
    client.post(
        f"/pets/{pet_id}/vaccinations/",
        json={
            "vaccine_name": "DHPP",
            "date_administered": str(today - timedelta(days=367)),
            "next_due_date": str(today - timedelta(days=2)),
        },
    )
    # Due soon vaccination (+3 days)
    client.post(
        f"/pets/{pet_id}/vaccinations/",
        json={
            "vaccine_name": "Rabies",
            "date_administered": str(today - timedelta(days=362)),
            "next_due_date": str(today + timedelta(days=3)),
        },
    )
    # Upcoming appointment (+20 days)
    client.post(
        f"/pets/{pet_id}/appointments/",
        json={
            "vet_name": "Paws Clinic",
            "reason": "Booster Visit",
            "appointment_date": str(today + timedelta(days=20)),
            "status": "Scheduled",
        },
    )

    # Default: all 3 returned, sorted overdue -> due_soon -> upcoming
    res = client.get("/reminders/?days_ahead=30&include_overdue=true")
    assert res.status_code == 200
    data = res.json()
    assert len(data) == 3
    assert [r["status"] for r in data] == ["overdue", "due_soon", "upcoming"]

    # Filter out overdue and limit window to 7 days
    res = client.get("/reminders/?days_ahead=7&include_overdue=false")
    data = res.json()
    assert len(data) == 1
    assert data[0]["title"] == "Rabies"