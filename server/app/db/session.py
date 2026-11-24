from pathlib import Path
from typing import Generator
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from app.core.config import settings

db_url = settings.DATABASE_URL
is_sqlite = "sqlite" in db_url

if is_sqlite and db_url.startswith("sqlite:///") and not (len(db_url) > 11 and db_url[10] == ":"):
    rel_path = db_url.replace("sqlite:///", "")
    server_dir = Path(__file__).resolve().parent.parent.parent
    abs_db = (server_dir / rel_path).resolve()
    db_url = f"sqlite:///{abs_db.as_posix()}"

engine_kwargs = {
    "echo": False,
}
if is_sqlite:
    engine_kwargs["connect_args"] = {"check_same_thread": False}
else:
    engine_kwargs["pool_pre_ping"] = True
    engine_kwargs["pool_size"] = 10
    engine_kwargs["max_overflow"] = 20

engine = create_engine(db_url, **engine_kwargs)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db() -> Generator[Session, None, None]:
    """Dependency that creates a separate database session for each request,
    committing or closing automatically upon request completion.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
