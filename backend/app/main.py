from pathlib import Path
from typing import Generator, List

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app import auth, db, models, schemas

load_dotenv()

app = FastAPI()

REPO_ROOT = Path(__file__).resolve().parents[2]
FRONTEND_DIR = REPO_ROOT / "frontend"

app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")


@app.on_event("startup")
def on_startup() -> None:
    models.Base.metadata.create_all(bind=db.engine)
    seed_user()


def get_db() -> Generator[Session, None, None]:
    session = db.SessionLocal()
    try:
        yield session
    finally:
        session.close()


def seed_user() -> None:
    session = db.SessionLocal()
    try:
        existing = session.execute(
            select(models.User).where(models.User.username == "matthewtrump")
        ).scalar_one_or_none()
        if existing:
            return
        user = models.User(
            uuid=models.User.new_uuid(),
            username="matthewtrump",
            email="matthew.trump@gmail.com",
            password_hash=auth.hash_password("Eagle123"),
            level=3,
        )
        session.add(user)
        session.commit()
    finally:
        session.close()


def get_current_user(
    request: Request, session: Session = Depends(get_db)
) -> models.User:
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing token")
    token = auth_header.split(" ", 1)[1]
    try:
        subject = auth.decode_token(token)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session expired")
    user = session.execute(
        select(models.User).where(models.User.uuid == subject)
    ).scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session expired")
    return user


def require_admin(user: models.User = Depends(get_current_user)) -> models.User:
    if user.level < 2:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    return user


def require_superadmin(user: models.User = Depends(get_current_user)) -> models.User:
    if user.level < 3:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Superadmin access required"
        )
    return user


@app.post("/api/auth/login", response_model=schemas.TokenResponse)
def login(payload: schemas.LoginRequest, session: Session = Depends(get_db)):
    user = session.execute(
        select(models.User).where(models.User.username == payload.username)
    ).scalar_one_or_none()
    if not user or not auth.verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    token = auth.create_access_token(user.uuid)
    return schemas.TokenResponse(
        access_token=token,
        user=schemas.UserResponse(
            uuid=user.uuid,
            username=user.username,
            email=user.email,
            level=user.level,
        ),
    )


@app.post("/api/auth/logout")
def logout():
    return {"message": "Logged out"}


@app.get("/api/me", response_model=schemas.UserResponse)
def me(user: models.User = Depends(get_current_user)):
    return schemas.UserResponse(
        uuid=user.uuid, username=user.username, email=user.email, level=user.level
    )


@app.get("/api/profile", response_model=schemas.UserResponse)
def profile(user: models.User = Depends(get_current_user)):
    return schemas.UserResponse(
        uuid=user.uuid, username=user.username, email=user.email, level=user.level
    )


@app.get("/api/admin/users", response_model=List[schemas.UserResponse])
def list_users(
    _: models.User = Depends(require_admin), session: Session = Depends(get_db)
):
    users = session.execute(select(models.User).order_by(models.User.id)).scalars().all()
    return [
        schemas.UserResponse(
            uuid=user.uuid, username=user.username, email=user.email, level=user.level
        )
        for user in users
    ]


@app.get("/api/admin/users/{user_uuid}", response_model=schemas.AdminUserResponse)
def get_user(
    user_uuid: str,
    _: models.User = Depends(require_admin),
    session: Session = Depends(get_db),
):
    user = session.execute(
        select(models.User).where(models.User.uuid == user_uuid)
    ).scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return schemas.AdminUserResponse(
        id=user.id,
        uuid=user.uuid,
        username=user.username,
        email=user.email,
        level=user.level,
    )


@app.post("/api/admin/users", response_model=schemas.UserResponse, status_code=201)
def create_user(
    payload: schemas.UserCreate,
    _: models.User = Depends(require_admin),
    session: Session = Depends(get_db),
):
    user = models.User(
        uuid=models.User.new_uuid(),
        username=payload.username,
        email=payload.email,
        password_hash=auth.hash_password(payload.password),
        level=1,
    )
    session.add(user)
    try:
        session.commit()
    except IntegrityError:
        session.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Username or email already exists",
        )
    return schemas.UserResponse(
        uuid=user.uuid, username=user.username, email=user.email, level=user.level
    )


@app.patch("/api/admin/users/{user_uuid}/level", response_model=schemas.UserResponse)
def update_user_level(
    user_uuid: str,
    payload: schemas.LevelUpdate,
    _: models.User = Depends(require_superadmin),
    session: Session = Depends(get_db),
):
    user = session.execute(
        select(models.User).where(models.User.uuid == user_uuid)
    ).scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    if user.level == 3:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot modify superadmin")
    user.level = payload.level
    session.commit()
    return schemas.UserResponse(
        uuid=user.uuid, username=user.username, email=user.email, level=user.level
    )


@app.get("/", include_in_schema=False)
def index():
    return FileResponse(FRONTEND_DIR / "index.html")


@app.get("/{full_path:path}", include_in_schema=False)
def spa_fallback(full_path: str):
    if full_path.startswith("api") or full_path.startswith("static"):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
    return FileResponse(FRONTEND_DIR / "index.html")
