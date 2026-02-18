import os
from pathlib import Path

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker


def get_database_url() -> str:
    sqlite_path = os.getenv("SQLITE_PATH", "./show_linker.db")
    path = Path(sqlite_path)
    if not path.is_absolute():
        path = Path.cwd() / path
    return f"sqlite:///{path}"


engine = create_engine(
    get_database_url(),
    connect_args={"check_same_thread": False},
    future=True,
)

SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)
