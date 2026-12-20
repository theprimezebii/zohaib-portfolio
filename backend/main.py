import traceback
import certifi
from pathlib import Path as _Path
from dotenv import load_dotenv as _load_dotenv
_load_dotenv(_Path(__file__).resolve().parent / ".env", override=False)
_load_dotenv(_Path(__file__).resolve().parent.parent / ".env", override=False)

from datetime import datetime, timezone
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
try:
    from config import IS_VERCEL, get_mongo_uri
except ImportError:
    try:
        from config import IS_VERCEL, get_mongo_uri
    except ImportError:
        from backend.config import IS_VERCEL, get_mongo_uri
try:
    from db import get_db, set_mongo_uri_and_test
except ImportError:
    try:
        from db import get_db, set_mongo_uri_and_test
    except ImportError:
        from backend.db import get_db, set_mongo_uri_and_test
try:
    from auth import hash_password, verify_password, make_token, verify_token
except ImportError:
    try:
        from auth import hash_password, verify_password, make_token, verify_token
    except ImportError:
        from backend.auth import hash_password, verify_password, make_token, verify_token
try:
    from models import AuthPayload, ProfileData, DatabaseConfigPayload
except ImportError:
    try:
        from models import AuthPayload, ProfileData, DatabaseConfigPayload
    except ImportError:
        from backend.models import AuthPayload, ProfileData, DatabaseConfigPayload

app = FastAPI(title="Dynamic Portfolio CMS API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health():
    return {"status": "ok", "vercel": IS_VERCEL, "db_configured": bool(get_mongo_uri())}

@app.get("/api/admin/db-config")
def get_db_config(username: str = Depends(verify_token)):
    uri = get_mongo_uri()
    masked = (uri[:20] + "..." + uri[-12:]) if len(uri) > 36 else uri
    return {"configured": bool(uri), "masked_uri": masked}

@app.put("/api/admin/db-config")
def update_db_config(payload: DatabaseConfigPayload, username: str = Depends(verify_token)):
    try:
        set_mongo_uri_and_test(payload.mongo_uri)
        _PORTFOLIO_CACHE.clear()
        return {"status": "connected", "message": "Database URI verified and saved."}
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Connection failed: {str(e)}")

@app.get("/api/users")
def list_users():
    db = get_db()
    docs = list(db["portfolios"].find({}, {"_id": 0, "username": 1, "profile.full_name": 1, "profile.tagline": 1}))
    return [{"username": d["username"], "full_name": d.get("profile", {}).get("full_name", d["username"]), "tagline": d.get("profile", {}).get("tagline", "")} for d in docs]

@app.post("/api/auth/register")
def register(payload: AuthPayload):
    uname = payload.username.strip().lower()
    db = get_db()
    if db["portfolios"].find_one({"username": uname}):
        raise HTTPException(status_code=409, detail="Username already exists")
    default_profile = {
        "full_name": payload.username.strip(),
        "tagline": "Software Engineer & Builder",
        "bio": "Edit this bio from your Admin Panel.",
        "location": "", "email": "", "github": "", "linkedin": "",
        "avatar_base64": "", "skills": ["Python", "React", "FastAPI"],
        "projects": [], "experience": [],
    }
    db["portfolios"].insert_one({
        "username": uname,
        "password_hash": hash_password(payload.password),
        "profile": default_profile,
        "updated_at": datetime.now(timezone.utc).isoformat()
    })
    return {"token": make_token(uname), "username": uname, "profile": default_profile}

@app.post("/api/auth/login")
def login(payload: AuthPayload):
    uname = payload.username.strip().lower()
    db = get_db()
    user = db["portfolios"].find_one({"username": uname})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    return {"token": make_token(uname), "username": uname, "profile": user["profile"]}
@app.get("/api/portfolio/me")
def get_my_portfolio(user = Depends(verify_token)):
    db = get_db()
    username = user.get("username") or user.get("sub") if isinstance(user, dict) else str(user)
    username = (username or "zohaib").strip()
    doc = db["portfolios"].find_one({"username": username}, {"_id": 0, "password_hash": 0})
    if not doc:
        doc = db["portfolios"].find_one({"username": "zohaib"}, {"_id": 0, "password_hash": 0})
    if not doc:
        raise HTTPException(status_code=404, detail=f"Portfolio not found for {username}")
    return doc

_PORTFOLIO_CACHE = {}
_PORTFOLIO_CACHE_TTL = 300.0  # seconds


@app.get("/api/portfolio/{username}")
def get_portfolio(username: str):
    import time
    uname = username.strip().lower()
    now = time.monotonic()
    cached = _PORTFOLIO_CACHE.get(uname)
    if cached and now < cached[0]:
        return cached[1]
    db = get_db()
    user = db["portfolios"].find_one({"username": uname}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=404, detail="Portfolio not found")
    _PORTFOLIO_CACHE[uname] = (now + _PORTFOLIO_CACHE_TTL, user)
    return user

@app.put("/api/portfolio/me")

def _compress_base64_image(val: str, max_dim: int = 900, quality: int = 78) -> str:
    if not isinstance(val, str) or not val.startswith("data:image/") or ";base64," not in val or len(val) < 60_000:
        return val
    try:
        import base64, io
        from PIL import Image
        _, b64 = val.split(";base64,", 1)
        img = Image.open(io.BytesIO(base64.b64decode(b64)))
        if img.mode in ("RGBA", "LA") or (img.mode == "P" and "transparency" in img.info):
            img = img.convert("RGBA")
        else:
            img = img.convert("RGB")
        img.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        img.save(buf, format="WEBP", quality=quality, method=6)
        new_val = "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode("ascii")
        return new_val if len(new_val) < len(val) else val
    except Exception:
        return val

def _compress_profile_images(obj):
    if isinstance(obj, dict):
        return {k: _compress_profile_images(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [_compress_profile_images(item) for item in obj]
    if isinstance(obj, str):
        return _compress_base64_image(obj)
    return obj

def update_my_portfolio(profile: ProfileData, username: str = Depends(verify_token)):
    db = get_db()
    res = db["portfolios"].update_one(
        {"username": username},
        {"$set": {"profile": _compress_profile_images(profile.model_dump()), "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    _PORTFOLIO_CACHE.pop(username.strip().lower(), None)
    return {"status": "updated", "username": username, "profile": profile.model_dump()}

@app.delete("/api/portfolio/me")
def delete_my_portfolio(username: str = Depends(verify_token)):
    db = get_db()
    db["portfolios"].delete_one({"username": username})
    _PORTFOLIO_CACHE.pop(username.strip().lower(), None)
    return {"status": "deleted", "username": username}


# --- LIVE_500_DIAG_HANDLER ---
@app.middleware("http")
async def _log_unhandled_500(request, call_next):
    try:
        return await call_next(request)
    except Exception:
        print(f"[500] {request.method} {request.url.path}")
        traceback.print_exc()
        raise

@app.get("/api/primary")
def get_primary_portfolio():
    try:
        db = get_db()
        user = db["portfolios"].find_one({}, {"_id": 0, "password_hash": 0})
        if user:
            return user
    except Exception:
        print("[/api/primary] db lookup failed:")
        traceback.print_exc()

    fallback_path = Path(__file__).resolve().parent / "fallback_store.json"
    if fallback_path.exists():
        import json
        data = json.loads(fallback_path.read_text(encoding="utf-8"))
        portfolios = data.get("portfolios") or []
        if portfolios:
            doc = dict(portfolios[0])
            doc.pop("password_hash", None)
            doc.pop("_id", None)
            return doc

    raise HTTPException(status_code=404, detail="No portfolio found in database")
from bson import ObjectId
from datetime import datetime, timezone
try:
    from models import ContactMessagePayload
except ImportError:
    try:
        from models import ContactMessagePayload
    except ImportError:
        from backend.models import ContactMessagePayload

@app.post("/api/contact")
def submit_contact(payload: ContactMessagePayload):
    db = get_db()
    doc = {
        "name": payload.name.strip(),
        "email": payload.email.strip(),
        "reason": payload.reason.strip(),
        "message": payload.message.strip(),
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    res = db["messages"].insert_one(doc)
    return {"ok": True, "id": str(res.inserted_id)}

@app.get("/api/admin/messages")
def list_messages(user: dict = Depends(verify_token)):
    db = get_db()
    docs = list(db["messages"].find({}).sort("created_at", -1))
    out = []
    for d in docs:
        d["id"] = str(d.pop("_id"))
        out.append(d)
    return out

@app.delete("/api/admin/messages/{msg_id}")
def delete_message(msg_id: str, user: dict = Depends(verify_token)):
    db = get_db()
    try:
        oid = ObjectId(msg_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid message id")
    res = db["messages"].delete_one({"_id": oid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Message not found")
    return {"ok": True}

try:

    try:
        from models import AssistantQuery
    except ImportError:
        from backend.models import AssistantQuery

except ImportError:

    try:
        from models import AssistantQuery
    except ImportError:
        from backend.models import AssistantQuery

@app.post("/api/assistant")
def portfolio_assistant(payload: dict):
    import os, re as _re, urllib.request, json as _json

    db = get_db()
    user = db["portfolios"].find_one({"username": "zohaib"}, {"_id": 0, "password_hash": 0}) or db["portfolios"].find_one({}, {"_id": 0, "password_hash": 0})
    if not user:
        return {"reply": "Portfolio data is not available right now."}

    profile = user.get("profile", {})
    name = profile.get("full_name", "Zohaib Madni")
    question = (payload.get("question") or payload.get("message") or payload.get("query") or "").strip()
    if not question:
        return {"reply": f"Ask me anything about {name}'s skills, projects, experience, certifications, or education."}

    cfg = db["settings"].find_one({"_id": "assistant_config"}) or {}
    groq_key = (cfg.get("groq_api_key") or os.getenv("GROQ_API_KEY") or "").strip()
    assistant_name = cfg.get("assistant_name", "ZOLF")

    skill_lines = [f"{g.get('category', 'Skills')}: {', '.join(g.get('items', []))}" for g in profile.get("skill_groups", []) if g.get("items")]
    proj_lines = [f"{pr.get('title')} [{', '.join(pr.get('tech', []))}]: {(pr.get('description') or '').strip()}" for pr in profile.get("projects", [])]
    exp_lines = [f"{e.get('role')} @ {e.get('company')} ({e.get('period')}): {e.get('details', '')}" for e in profile.get("experience", [])]
    cert_lines = [f"{c.get('title')} - {c.get('issuer')} ({c.get('year')})" for c in profile.get("certifications", [])]
    edu_lines = [f"{ed.get('degree')} - {ed.get('institution')} ({ed.get('period')}) {ed.get('details', '')}" for ed in profile.get("education", [])]

    if groq_key:
        system_prompt = (
            f"You are {assistant_name}, the AI portfolio assistant for {name}. "
            "Answer recruiter and visitor questions concisely and professionally using ONLY the exact facts below. "
            "Never invent, rename, or merge projects, companies, or skills. "
            "Do NOT use asterisks (** or *) or markdown bolding anywhere. "
            "Use plain clean text with short bullet points starting with '- ' and simple labels like 'Label:' when listing items. "
            "When directing visitors to a page section, use its exact name: Contact form, Skills, Projects, Experience, Certifications, or Education. "
            "If someone asks for the contact form or how to reach out, reply clearly: "
            "'You can send a message directly using the Contact form or email theprimezebii@gmail.com.' "
            "Never say you don't have the link to a section listed below.\n\n"
            f"Name: {name}\nTagline: {profile.get('tagline', '')}\nBio: {profile.get('bio', '')}\n"
            f"Location: {profile.get('location', '')}\nEmail: {profile.get('email', '')}\n"
            f"GitHub: {profile.get('github', '')}\nLinkedIn: {profile.get('linkedin', '')}\n\n"
            "SKILLS:\n" + "\n".join(skill_lines) + "\n\n"
            "PROJECTS:\n" + "\n".join(proj_lines) + "\n\n"
            "EXPERIENCE:\n" + "\n".join(exp_lines) + "\n\n"
            "CERTIFICATIONS:\n" + "\n".join(cert_lines) + "\n\n"
            "EDUCATION:\n" + "\n".join(edu_lines) + "\n\n"
            "SITE SECTIONS:\n"
            "- Contact form (#contact) - direct message form\n"
            "- Skills (#skills) - technical stack\n"
            "- Projects (#projects) - featured projects\n"
            "- Experience (#experience) - internships & volunteer work\n"
            "- Certifications (#certifications) - certificates & training\n"
            "- Education (#education) - degree & academic background\n"
        )
        try:
            body = _json.dumps({
                "model": "openai/gpt-oss-120b",
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": question},
                ],
                "temperature": 0.1,
                "max_tokens": 900,
            }).encode("utf-8")
            req = urllib.request.Request(
                "https://api.groq.com/openai/v1/chat/completions",
                data=body,
                headers={
                    "Authorization": f"Bearer {groq_key}",
                    "Content-Type": "application/json",
                    "User-Agent": "ZOLF-Portfolio/1.0",
                },
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = _json.loads(resp.read().decode("utf-8"))
                reply = data["choices"][0]["message"]["content"].strip()
                if reply:
                    reply = _re.sub(r"\*\*(.*?)\*\*", r"\1", reply)
                    reply = _re.sub(r"^\s*\*\s+", "\u2022 ", reply, flags=_re.M)
                    reply = reply.replace("**", "")
                    return {"reply": reply, "provider": "groq"}
        except Exception:
            pass

    msg = question.lower()
    if any(w in msg for w in ["skill", "stack", "tool", "tech"]):
        return {"reply": f"{name}'s Technical Stack:\n" + "\n".join(f"\u2022 {l}" for l in skill_lines)} if skill_lines else {"reply": "Skills are not listed yet."}
    if any(w in msg for w in ["project", "build", "built", "work", "portfolio", "fyp", "guardloop", "cybersaathi", "ezo", "anywhere", "zoya"]):
        return {"reply": f"Featured Projects ({len(proj_lines)}):\n" + "\n".join(f"\u2022 {l}" for l in proj_lines)}
    if any(w in msg for w in ["experience", "intern", "job", "company", "mgc", "developershub"]):
        return {"reply": f"{name}'s Experience:\n" + "\n".join(f"\u2022 {l}" for l in exp_lines)}
    if any(w in msg for w in ["cert", "training", "badge", "pkcert", "pseb", "cisco"]):
        return {"reply": f"{name}'s Certifications:\n" + "\n".join(f"\u2022 {l}" for l in cert_lines)}
    if any(w in msg for w in ["edu", "degree", "uni", "cgpa", "arid", "fsc"]):
        return {"reply": f"{name}'s Education:\n" + "\n".join(f"\u2022 {l}" for l in edu_lines)}
    if any(w in msg for w in ["contact", "email", "hire", "github", "linkedin", "reach"]):
        parts = [f"\u2022 {k}: {profile[v]}" for k, v in [("Email", "email"), ("GitHub", "github"), ("LinkedIn", "linkedin"), ("Location", "location")] if profile.get(v)]
        return {"reply": f"You can send a message directly using the Contact form or reach {name}:\n" + "\n".join(parts)}
    return {"reply": f"{name} is a {profile.get('tagline', 'Software Engineering student')}. Ask me about Skills, Projects, Experience, Certifications, Education, or the Contact form!"}

@app.get("/api/admin/assistant-config")
def get_assistant_config(user=Depends(verify_token)):
    import os
    db = get_db()
    username = user.get("username", "zohaib") if isinstance(user, dict) else str(user)
    cfg = db["settings"].find_one({"_id": "assistant_config"}) or {}
    db_key = (cfg.get("groq_api_key") or "").strip()
    env_key = (os.getenv("GROQ_API_KEY") or "").strip()
    active_key = db_key or env_key
    masked = (active_key[:6] + "..." + active_key[-4:]) if len(active_key) > 10 else ("Configured" if active_key else "")
    return {
        "username": username,
        "assistant_name": cfg.get("assistant_name", "ZOLF"),
        "greeting": cfg.get("greeting", "Hey! Ask me about skills, projects, experience, certifications, or how to get in touch."),
        "has_groq_key": bool(active_key),
        "groq_key_source": "admin" if db_key else ("env" if env_key else "none"),
        "groq_key_masked": masked,
    }

@app.put("/api/admin/assistant-config")
def update_assistant_config(payload: dict, user=Depends(verify_token)):
    db = get_db()
    existing = db["settings"].find_one({"_id": "assistant_config"}) or {}
    update = {
        "assistant_name": (payload.get("assistant_name") or existing.get("assistant_name") or "ZOLF").strip()[:40],
        "greeting": (payload.get("greeting") or existing.get("greeting") or "Hey! Ask me about skills, projects, experience, certifications, or how to get in touch.").strip()[:240],
    }
    if "groq_api_key" in payload:
        new_key = (payload.get("groq_api_key") or "").strip()
        if new_key:
            update["groq_api_key"] = new_key
        elif payload.get("clear_groq_key"):
            update["groq_api_key"] = ""
    db["settings"].update_one({"_id": "assistant_config"}, {"$set": update}, upsert=True)
    return {"ok": True, **get_assistant_config(user)}


