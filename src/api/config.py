# Location: src/api/config.py
import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key")
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL",
        "postgresql://postgres:password@localhost:5432/fake_scheme_db"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    DEBUG = True