import json
import os

from pathlib import Path
from dotenv import load_dotenv as _load_dotenv
_ROOT_ENV = Path(__file__).resolve().parent.parent / ".env"
_BACKEND_ENV = Path(__file__).resolve().parent / ".env"
if _ROOT_ENV.exists():
    _load_dotenv(_ROOT_ENV, override=False)
if _BACKEND_ENV.exists():
    _load_dotenv(_BACKEND_ENV, override=True)

import threading
from pathlib import Path
import certifi
from pymongo import MongoClient
from pymongo.errors import PyMongoError

_LOCK = threading.Lock()
_client = None
_FALLBACK_FILE = Path(__file__).resolve().parent / "fallback_store.json"


class _FallbackCursor(list):
    def sort(self, *args, **kwargs):
        return self

    def limit(self, n):
        return _FallbackCursor(self[:n])


class _FallbackCollection:
    def __init__(self, store, name):
        self._store = store
        self._name = name

    def _rows(self):
        return self._store.setdefault(self._name, [])

    def find_one(self, query=None, projection=None):
        query = query or {}
        for row in self._rows():
            if all(row.get(k) == v for k, v in query.items()):
                return _project(row, projection)
        return None

    def find(self, query=None, projection=None):
        query = query or {}
        out = []
        for row in self._rows():
            if all(row.get(k) == v for k, v in query.items()):
                out.append(_project(row, projection))
        return _FallbackCursor(out)

    def insert_one(self, doc):
        row = dict(doc)
        self._rows().append(row)
        _save_fallback(self._store)
        return type("InsertResult", (), {"inserted_id": row.get("_id")})()

    def update_one(self, query, update, upsert=False):
        rows = self._rows()
        for row in rows:
            if all(row.get(k) == v for k, v in query.items()):
                if "$set" in update:
                    row.update(update["$set"])
                _save_fallback(self._store)
                return type("UpdateResult", (), {"matched_count": 1})()
        if upsert:
            row = dict(query)
            if "$set" in update:
                row.update(update["$set"])
            rows.append(row)
            _save_fallback(self._store)
        return type("UpdateResult", (), {"matched_count": 0})()


def _project(row, projection):
    data = dict(row)
    if not projection:
        return data
    include = [k for k, v in projection.items() if v and k != "_id"]
    if include:
        out = {k: data[k] for k in include if k in data}
        if projection.get("_id"):
            out["_id"] = data.get("_id")
        return out
    out = dict(data)
    for k, v in projection.items():
        if not v:
            out.pop(k, None)
    return out


def _load_fallback():
    if not _FALLBACK_FILE.exists():
        return {"portfolios": [], "messages": [], "settings": []}
    try:
        return json.loads(_FALLBACK_FILE.read_text(encoding="utf-8"))
    except Exception:
        return {"portfolios": [], "messages": [], "settings": []}


def _save_fallback(data):
    _FALLBACK_FILE.write_text(json.dumps(data, indent=2), encoding="utf-8")


class _FallbackDB:
    name = "local_fallback"

    def __init__(self):
        self._store = _load_fallback()

    def __getitem__(self, name):
        return _FallbackCollection(self._store, name)

    def command(self, *args, **kwargs):
        return {"ok": 1, "fallback": True}


_ATLAS_FAIL_UNTIL = 0.0


def get_client():
    global _client
    uri = (os.getenv("MONGO_URI") or "").strip()
    if not uri:
        return None
    with _LOCK:
        if _client is None:
            _client = MongoClient(
                uri,
                serverSelectionTimeoutMS=5000,
                connectTimeoutMS=5000,
                socketTimeoutMS=30000,
                retryWrites=True,
                tlsCAFile=certifi.where(),
            )
    return _client


_ATLAS_OK_UNTIL = 0.0


def get_db():
    global _ATLAS_FAIL_UNTIL, _ATLAS_OK_UNTIL, _client
    import time
    db_name = (os.getenv("DB_NAME") or "portfolio_cms").strip()
    now = time.monotonic()
    if now < _ATLAS_FAIL_UNTIL:
        return _FallbackDB()
    client = get_client()
    if client is None:
        return _FallbackDB()
    db = client[db_name]
    if now < _ATLAS_OK_UNTIL:
        return db
    try:
        db.command("ping")
        _ATLAS_OK_UNTIL = now + 120.0
        return db
    except Exception:
        _ATLAS_FAIL_UNTIL = now + 30.0
        _ATLAS_OK_UNTIL = 0.0
        with _LOCK:
            try:
                if _client is not None:
                    _client.close()
            except Exception:
                pass
            _client = None
        return _FallbackDB()

def test_mongo_uri(new_uri: str):
    cleaned = (new_uri or "").strip()
    if not cleaned:
        return False, "Empty MongoDB URI"
    try:
        test_client = MongoClient(
            cleaned,
            serverSelectionTimeoutMS=4000,
            connectTimeoutMS=4000,
            tlsCAFile=certifi.where(),
        )
        test_client.admin.command("ping")
        test_client.close()
        return True, "Connected to MongoDB Atlas"
    except Exception as exc:
        return False, f"Atlas TLS/connection failed ({exc}); local fallback active"


def _persist_mongo_uri(uri: str):
    env_files = [
        Path(__file__).resolve().parent / ".env",
        Path(__file__).resolve().parent.parent / ".env",
    ]
    for target in env_files:
        lines = []
        if target.exists():
            lines = target.read_text(encoding="utf-8", errors="replace").splitlines()
        replaced = False
        out = []
        for line in lines:
            if line.startswith("MONGO_URI="):
                out.append(f"MONGO_URI={uri}")
                replaced = True
            else:
                out.append(line)
        if not replaced:
            out.append(f"MONGO_URI={uri}")
        target.write_text("\n".join(out) + "\n", encoding="utf-8", newline="\n")

def set_mongo_uri_and_test(new_uri: str, db_name: str | None = None):
    global _client, _ATLAS_FAIL_UNTIL, _ATLAS_OK_UNTIL
    cleaned = (new_uri or "").strip()
    if not cleaned:
        return False, "Empty MongoDB URI"
    os.environ["MONGO_URI"] = cleaned
    if db_name:
        os.environ["DB_NAME"] = db_name.strip()
    with _LOCK:
        _client = None
    _ATLAS_FAIL_UNTIL = 0.0
    _ATLAS_OK_UNTIL = 0.0
    _persist_mongo_uri(cleaned)
    try:
        try:
            from config import save_mongo_uri
        except ImportError:
            try:
                from config import save_mongo_uri
            except ImportError:
                from backend.config import save_mongo_uri
        save_mongo_uri(cleaned)
    except Exception:
        pass
    return test_mongo_uri(cleaned)
