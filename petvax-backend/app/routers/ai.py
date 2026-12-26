import os
import time
import logging
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from google import genai
from google.genai import types

from .. import models
from ..auth import get_current_user  # match your actual import path
from ..database import get_db

router = APIRouter(prefix="/ai", tags=["AI Care Assistant"])
logger = logging.getLogger("llmops")

PROMPT_VERSION = "v1.0"
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))


class CareSummaryOut(BaseModel):
    summary: str
    urgent_actions: list[str]
    general_tips: list[str]
    prompt_version: str
    latency_ms: float


@router.post("/pets/{pet_id}/summary", response_model=CareSummaryOut)
def get_pet_care_summary(
    pet_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    # 1. Enforce user isolation
    pet = (
        db.query(models.Pet)
        .filter(models.Pet.id == pet_id, models.Pet.owner_id == current_user.id)
        .first()
    )
    if pet is None:
        raise HTTPException(status_code=404, detail="Pet not found")

    vaccinations = (
        db.query(models.Vaccination)
        .filter(models.Vaccination.pet_id == pet.id)
        .all()
    )
    appointments = (
        db.query(models.Appointment)
        .filter(models.Appointment.pet_id == pet.id)
        .all()
    )

    # 2. Versioned prompt
    vax_text = "\n".join(
        f"- {v.vaccine_name}: given {v.date_administered}, next due {v.next_due_date}"
        for v in vaccinations
    ) or "None recorded."

    appt_text = "\n".join(
        f"- {a.appointment_date}: {a.reason} ({a.status})"
        for a in appointments
    ) or "None recorded."

    prompt = f"""
    You are a helpful pet care assistant. Summarize this pet's care status concisely.
    Do not diagnose medical conditions; remind the owner to consult a vet for medical concerns.

    Pet: {pet.name} ({pet.species}, breed: {pet.breed or 'Unknown'}, age: {pet.age or 'Unknown'})
    Vaccinations:
    {vax_text}
    Appointments:
    {appt_text}
    """

    # 3. Timed inference + structured output
    start = time.perf_counter()
    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema={
                    "type": "object",
                    "properties": {
                        "summary": {"type": "string"},
                        "urgent_actions": {"type": "array", "items": {"type": "string"}},
                        "general_tips": {"type": "array", "items": {"type": "string"}},
                    },
                    "required": ["summary", "urgent_actions", "general_tips"],
                },
            ),
        )
        latency_ms = round((time.perf_counter() - start) * 1000, 2)
    except Exception as e:
        logger.error(f"LLM call failed | version={PROMPT_VERSION} | pet_id={pet_id} | error={e}")
        raise HTTPException(status_code=502, detail="AI service temporarily unavailable")

    logger.info(
        f"LLM success | version={PROMPT_VERSION} | user_id={current_user.id} | "
        f"pet_id={pet_id} | latency_ms={latency_ms}"
    )

    import json
    data = json.loads(response.text)
    return CareSummaryOut(
        **data,
        prompt_version=PROMPT_VERSION,
        latency_ms=latency_ms,
    )