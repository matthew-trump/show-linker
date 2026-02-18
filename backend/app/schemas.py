from pydantic import BaseModel, EmailStr, Field, field_validator

USERNAME_REGEX = r"^[A-Za-z0-9][A-Za-z0-9]*$"


class LoginRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=32, pattern=USERNAME_REGEX)
    password: str = Field(..., min_length=8, max_length=128)


class UserBase(BaseModel):
    uuid: str
    username: str
    email: EmailStr
    level: int


class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=32, pattern=USERNAME_REGEX)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)

    @field_validator("password")
    @classmethod
    def password_strength(cls, value: str) -> str:
        if not any(ch.islower() for ch in value):
            raise ValueError("Password must include a lowercase letter")
        if not any(ch.isupper() for ch in value):
            raise ValueError("Password must include an uppercase letter")
        if not any(ch.isdigit() for ch in value):
            raise ValueError("Password must include a number")
        return value


class UserResponse(UserBase):
    pass


class AdminUserResponse(UserResponse):
    id: int


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class LevelUpdate(BaseModel):
    level: int = Field(..., ge=1, le=2)
