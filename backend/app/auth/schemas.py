import uuid
from typing import Annotated

from pydantic import AfterValidator, EmailStr, Field, StringConstraints

from app.auth.passwords import MAXIMUM_PASSWORD_LENGTH, validate_new_password
from app.core.schemas import ApiModel, text

EnteredPassword = Annotated[str, Field(min_length=1, max_length=MAXIMUM_PASSWORD_LENGTH)]


NewPassword = Annotated[str, AfterValidator(validate_new_password)]
EnteredEmail = Annotated[str, StringConstraints(strip_whitespace=True, to_lower=True, min_length=1, max_length=254)]
LinkToken = Annotated[str, Field(min_length=1, max_length=100)]


class LoginRequest(ApiModel):
    email: EnteredEmail
    password: EnteredPassword


class ChangePasswordRequest(ApiModel):
    current_password: EnteredPassword
    new_password: NewPassword


class RegistrationRequest(ApiModel):
    full_name: Annotated[str, text(100, 1)]
    email: Annotated[EmailStr, Field(max_length=254)]
    workspace_name: Annotated[str, text(100, 1)]
    password: NewPassword


class ConfirmRegistrationRequest(ApiModel):
    token: LinkToken


class PasswordResetRequest(ApiModel):
    email: EnteredEmail


class ConfirmPasswordResetRequest(ApiModel):
    token: LinkToken
    new_password: NewPassword


class AgencyUserResponse(ApiModel):
    id: uuid.UUID
    email: str
    full_name: str


class SessionResponse(ApiModel):
    user: AgencyUserResponse
    csrf_token: str
