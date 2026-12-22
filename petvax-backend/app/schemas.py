from pydantic import BaseModel,Field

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

