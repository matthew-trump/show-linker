import os
from datetime import datetime, timedelta
from typing import Optional

from jose import JWTError, jwt
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(subject: str, expires_minutes: Optional[int] = None) -> str:
    secret_key = os.getenv("JWT_SECRET", "change-me")
    algorithm = os.getenv("JWT_ALG", "HS256")
    minutes = expires_minutes or int(os.getenv("JWT_EXPIRE_MINUTES", "60"))
    expire = datetime.utcnow() + timedelta(minutes=minutes)
    payload = {"sub": subject, "exp": expire}
    return jwt.encode(payload, secret_key, algorithm=algorithm)


def decode_token(token: str) -> str:
    secret_key = os.getenv("JWT_SECRET", "change-me")
    algorithm = os.getenv("JWT_ALG", "HS256")
    try:
        payload = jwt.decode(token, secret_key, algorithms=[algorithm])
        subject = payload.get("sub")
        if not subject:
            raise JWTError("Missing subject")
        return subject
    except JWTError as exc:
        raise ValueError("Invalid token") from exc
