from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: EmailStr
    created_at: datetime
    backoffice_level: Optional[str] = None


class SignUpIn(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class SignInIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class GoogleAuthIn(BaseModel):
    """Google Identity Services ID token from the browser button."""

    idToken: str = Field(min_length=20, alias="id_token")

    model_config = ConfigDict(populate_by_name=True)


class ProfileUpdate(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    name: str = Field(min_length=1, max_length=255)
    mobile: str = ""
    address: str = ""
    date_of_birth: str = Field(default="", alias="dateOfBirth")


class ProfileOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    created_at: datetime
    backoffice_level: Optional[str] = None
    employee_id: Optional[int] = None
    employee_role: Optional[str] = None
    mobile: str = ""
    address: str = ""
    employer: str = ""
    license_number: str = ""
    license_exp_date: str = ""
    batch_no: str = ""
    aadhar_no: str = ""
    date_of_birth: str = ""


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut
