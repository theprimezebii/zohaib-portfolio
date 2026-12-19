import os
import json
import secrets
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env", override=False)
_BACKEND_ENV = Path(__file__).resolve().parent / ".env"
if _BACKEND_ENV.exists():
    load_dotenv(_BACKEND_ENV, override=True)

IS_VERCEL = bool(os.environ.get("VERCEL"))
TEMP_DIR = "/tmp" if IS_VERCEL else str(BASE_DIR / "tmp_cache")
os.makedirs(TEMP_DIR, exist_ok=True)

DB_CONFIG_PATH = os.path.join(TEMP_DIR, "db_config.json")
JWT_SECRET = os.environ.get("ADMIN_SECRET", secrets.token_hex(32))

def get_mongo_uri() -> str:
    if os.path.exists(DB_CONFIG_PATH):
        try:
            with open(DB_CONFIG_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
                if data.get("mongo_uri", "").strip():
                    return data["mongo_uri"].strip()
        except Exception:
            pass
    return os.environ.get("MONGO_URI", "").strip()

def save_mongo_uri(uri: str) -> None:
    with open(DB_CONFIG_PATH, "w", encoding="utf-8", newline="\n") as f:
        json.dump({"mongo_uri": uri.strip()}, f, indent=2)
