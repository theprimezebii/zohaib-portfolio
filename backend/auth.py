import hmac
import hashlib
import base64
import secrets
from datetime import datetime, timezone
from typing import Optional
from fastapi import HTTPException, Header
try:
    from config import JWT_SECRET
except ImportError:
    try:
        from config import JWT_SECRET
    except ImportError:
        from backend.config import JWT_SECRET

def hash_password(password: str, salt: Optional[str] = None) -> str:
    salt = salt or secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100000)
    return f"{salt}${base64.b64encode(dk).decode('ascii')}"

def verify_password(password: str, stored: str) -> bool:
    try:
        salt, _ = stored.split("$", 1)
        return hmac.compare_digest(hash_password(password, salt), stored)
    except Exception:
        return False

def make_token(username: str) -> str:
    payload = base64.urlsafe_b64encode(f"{username}:{int(datetime.now(timezone.utc).timestamp())}".encode()).decode()
    sig = hmac.new(JWT_SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()
    return f"{payload}.{sig}"

def verify_token(authorization: Optional[str] = Header(None)) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid token")
    token = authorization.split(" ", 1)[1]
    try:
        payload, sig = token.split(".", 1)
        expected = hmac.new(JWT_SECRET.encode(), payload.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(sig, expected):
            raise HTTPException(status_code=401, detail="Invalid token signature")
        raw = base64.urlsafe_b64decode(payload.encode()).decode()
        username, _ = raw.split(":", 1)
        return username
    except Exception:
        raise HTTPException(status_code=401, detail="Token verification failed")
