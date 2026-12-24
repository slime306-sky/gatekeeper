import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
import time
from pathlib import Path
from urllib.parse import quote

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse, RedirectResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

PORT = int(os.environ.get("PORT", "8095"))
DATA_DIR = Path(os.environ.get("DATA_DIR", str(Path(__file__).parent / "data")))
DATA_DIR.mkdir(parents=True, exist_ok=True)
DB_PATH = DATA_DIR / "gatekeeper.db"
SECRET_PATH = DATA_DIR / "secret.key"
STATIC_DIR = Path(__file__).parent / "static"

COOKIE_NAME = "gatekeeper_session"
SESSION_TTL_SECONDS = 60 * 60 * 24 * 14
USERNAME_RE = re.compile(r"^[a-z0-9_.-]{2,32}$")

ADMIN_USER = os.environ.get("ADMIN_USER", "divyan")
ADMIN_PASS = os.environ.get("ADMIN_PASS", "Illkillmyself2027")

ALL_PERMISSIONS = [
    "share", "mahabharat",
    "docs:acm", "docs:auth", "docs:oms", "docs:tms", "docs:crm", "docs:face",
    "logs:acm", "logs:auth", "logs:oms", "logs:tms", "logs:crm", "logs:face", "logs:kathayati",
    "logs:bitchiamcow", "logs:tuni", "logs:bhasma", "logs:mahabharat", "logs:gatekeeper", "logs:caddy", "logs:minecraft",
    "db:acm", "db:auth", "db:oms", "db:tms", "db:crm", "db:face_verification", "db:mahabharat", "db:bitchiamcow", "db:gatekeeper", "db:write",
    "monitor", "monitor:admin", "minecraft", "minecraft:admin",
]
DEFAULT_USER_PERMISSIONS = ["share", "mahabharat"]


def _load_secret() -> bytes:
    env_sec = os.environ.get("SESSION_SECRET", "").strip()
    if env_sec:
        return env_sec.encode("utf-8")
    if SECRET_PATH.exists():
        return SECRET_PATH.read_bytes().strip()
    sec = secrets.token_hex(32).encode("utf-8")
    SECRET_PATH.write_bytes(sec)
    return sec


SECRET = _load_secret()
app = FastAPI(title="Gatekeeper Auth", docs_url=None, redoc_url=None)
ASSETS_DIR = STATIC_DIR / "assets"
if ASSETS_DIR.exists():
    app.mount("/auth/assets", StaticFiles(directory=ASSETS_DIR), name="auth-assets")
    app.mount("/assets", StaticFiles(directory=ASSETS_DIR), name="root-assets")


def _spa_response() -> FileResponse:
    return FileResponse(STATIC_DIR / "index.html", headers={"Cache-Control": "no-cache"})


def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def hash_password(password: str) -> str:
    salt = os.urandom(16)
    digest = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=16384, r=8, p=1, dklen=32)
    return f"{salt.hex()}:{digest.hex()}"


def verify_password(password: str, stored: str) -> bool:
    try:
        salt_hex, digest_hex = stored.split(":", 1)
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(digest_hex)
        actual = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=16384, r=8, p=1, dklen=32)
        return hmac.compare_digest(actual, expected)
    except Exception:
        return False


def init_db() -> None:
    with get_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'user',
                status TEXT NOT NULL DEFAULT 'pending',
                permissions TEXT NOT NULL DEFAULT '["share","mahabharat"]',
                created_at INTEGER NOT NULL
            )
            """
        )
        cols = {r["name"] for r in conn.execute("PRAGMA table_info(users)")}
        if "permissions" not in cols:
            conn.execute("ALTER TABLE users ADD COLUMN permissions TEXT NOT NULL DEFAULT '[\"share\",\"mahabharat\"]'")
        row = conn.execute("SELECT id FROM users WHERE username = ?", (ADMIN_USER,)).fetchone()
        if not row:
            conn.execute(
                "INSERT INTO users (username, password_hash, role, status, permissions, created_at) VALUES (?, ?, 'admin', 'approved', ?, ?)",
                (ADMIN_USER, hash_password(ADMIN_PASS), json.dumps(ALL_PERMISSIONS), int(time.time())),
            )
        conn.commit()


init_db()


def parse_perms(raw: str | None, role: str) -> list[str]:
    if role == "admin":
        return list(ALL_PERMISSIONS)
    try:
        items = json.loads(raw or "[]")
        return [p for p in items if p in ALL_PERMISSIONS]
    except Exception:
        return list(DEFAULT_USER_PERMISSIONS)


def sign_session(username: str) -> str:
    payload = json.dumps({"u": username, "exp": int(time.time()) + SESSION_TTL_SECONDS}, separators=(",", ":")).encode()
    b64 = base64.urlsafe_b64encode(payload).decode("ascii").rstrip("=")
    sig = hmac.new(SECRET, b64.encode("ascii"), hashlib.sha256).hexdigest()
    return f"{b64}.{sig}"


def read_session(token: str | None) -> sqlite3.Row | None:
    if not token or "." not in token:
        return None
    b64, sig = token.rsplit(".", 1)
    expected_sig = hmac.new(SECRET, b64.encode("ascii"), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig, expected_sig):
        return None
    try:
        padded = b64 + "=" * (-len(b64) % 4)
        data = json.loads(base64.urlsafe_b64decode(padded))
        if int(data.get("exp", 0)) < int(time.time()):
            return None
        username = data.get("u")
        if not username:
            return None
    except Exception:
        return None

    with get_db() as conn:
        return conn.execute("SELECT id, username, role, status, permissions, created_at FROM users WHERE username = ?", (username,)).fetchone()


def safe_next(next_url: str | None, default: str = "/portal") -> str:
    if next_url and next_url.startswith("/") and not next_url.startswith("//"):
        return next_url
    return default


def require_admin(request: Request) -> sqlite3.Row:
    user = read_session(request.cookies.get(COOKIE_NAME))
    if not user or user["status"] != "approved" or user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


class AuthPayload(BaseModel):
    username: str
    password: str
    next: str | None = None


class PasswordResetPayload(BaseModel):
    password: str


class RolePayload(BaseModel):
    role: str


class PermissionsPayload(BaseModel):
    permissions: list[str]


@app.get("/login")
@app.get("/login/")
async def login_page(request: Request):
    user = read_session(request.cookies.get(COOKIE_NAME))
    if user and user["status"] == "approved":
        target = safe_next(request.query_params.get("next"), "/admin" if user["role"] == "admin" else "/portal")
        return RedirectResponse(target, status_code=302)
    return _spa_response()


@app.get("/portal")
@app.get("/portal/")
async def portal_page(request: Request):
    user = read_session(request.cookies.get(COOKIE_NAME))
    if not user or user["status"] != "approved":
        return RedirectResponse("/login?next=/portal", status_code=302)
    return _spa_response()


@app.get("/admin")
@app.get("/admin/")
async def admin_page(request: Request):
    user = read_session(request.cookies.get(COOKIE_NAME))
    if not user or user["status"] != "approved":
        return RedirectResponse("/login?next=/admin", status_code=302)
    if user["role"] != "admin":
        return HTMLResponse("<h3>403 Forbidden</h3><p>Admin access required. <a href='/portal'>Back to portal</a></p>", status_code=403)
    return _spa_response()


@app.get("/auth/me")
async def auth_me(request: Request):
    user = read_session(request.cookies.get(COOKIE_NAME))
    if not user or user["status"] != "approved":
        raise HTTPException(status_code=401, detail="Not authenticated")
    return {
        "username": user["username"],
        "role": user["role"],
        "status": user["status"],
        "permissions": parse_perms(user["permissions"], user["role"]),
    }


@app.post("/auth/login")
async def auth_login(payload: AuthPayload):
    username = payload.username.strip().lower()
    with get_db() as conn:
        user = conn.execute("SELECT * FROM users WHERE username = ?", (username,)).fetchone()
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid username or password.")
    if user["status"] == "pending":
        raise HTTPException(status_code=403, detail="Account is pending admin approval.")
    if user["status"] == "disabled":
        raise HTTPException(status_code=403, detail="Account has been disabled by admin.")

    default_next = "/admin" if user["role"] == "admin" else "/portal"
    redirect_to = safe_next(payload.next, default_next)

    resp = JSONResponse({"ok": True, "redirect": redirect_to, "role": user["role"]})
    resp.set_cookie(
        key=COOKIE_NAME,
        value=sign_session(user["username"]),
        httponly=True,
        samesite="lax",
        secure=True,
        max_age=SESSION_TTL_SECONDS,
        path="/",
    )
    return resp


@app.post("/auth/signup")
async def auth_signup(payload: AuthPayload):
    username = payload.username.strip().lower()
    if not USERNAME_RE.match(username):
        raise HTTPException(status_code=400, detail="Username must be 2-32 chars (a-z, 0-9, _, ., -).")
    if len(payload.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")

    try:
        with get_db() as conn:
            conn.execute(
                "INSERT INTO users (username, password_hash, role, status, permissions, created_at) VALUES (?, ?, 'user', 'pending', ?, ?)",
                (username, hash_password(payload.password), json.dumps(DEFAULT_USER_PERMISSIONS), int(time.time())),
            )
            conn.commit()
    except sqlite3.IntegrityError:
        raise HTTPException(status_code=409, detail="Username already exists.")

    return JSONResponse({"ok": True, "message": "Account created! Ask admin (divyan) to approve your account."})


@app.get("/auth/logout")
@app.post("/auth/logout")
async def auth_logout():
    resp = RedirectResponse("/login", status_code=302)
    resp.delete_cookie(COOKIE_NAME, path="/")
    return resp


@app.get("/auth/verify")
async def auth_verify(request: Request, role: str | None = None, perm: str | None = None):
    user = read_session(request.cookies.get(COOKIE_NAME))
    accept = request.headers.get("accept", "")
    fwd_uri = request.headers.get("x-forwarded-uri", "/")

    if not user or user["status"] != "approved":
        if "text/html" in accept:
            return RedirectResponse(f"/login?next={quote(fwd_uri, safe='/?=&')}", status_code=302)
        return Response(status_code=401)

    perms = parse_perms(user["permissions"], user["role"])
    has_perm = True
    if perm:
        if perm in ("logs", "db", "minecraft", "monitor"):
            has_perm = (perm in perms) or any(p.startswith(perm + ":") for p in perms)
        else:
            has_perm = perm in perms
    denied = (role == "admin" and user["role"] != "admin") or not has_perm
    if denied:
        if "text/html" in accept:
            return HTMLResponse(
                f"<h3>403 Forbidden</h3><p>Missing permission ({perm or role}). <a href='/portal'>Go to portal</a></p>",
                status_code=403,
            )
        return Response(status_code=403)

    return Response(
        status_code=200,
        headers={
            "X-Auth-User": user["username"],
            "X-Auth-Role": user["role"],
            "X-Auth-Permissions": ",".join(perms),
        },
    )


@app.get("/api/admin/users")
async def admin_list_users(request: Request):
    require_admin(request)
    with get_db() as conn:
        rows = conn.execute(
            "SELECT id, username, role, status, permissions, created_at FROM users ORDER BY CASE WHEN status='pending' THEN 0 ELSE 1 END, id DESC"
        ).fetchall()
    out = []
    for r in rows:
        d = dict(r)
        d["permissions"] = parse_perms(r["permissions"], r["role"])
        out.append(d)
    return {"users": out, "all_permissions": ALL_PERMISSIONS, "primary_admin": ADMIN_USER}


@app.post("/api/admin/users/{user_id}/approve")
async def admin_approve_user(user_id: int, request: Request):
    require_admin(request)
    with get_db() as conn:
        conn.execute("UPDATE users SET status = 'approved' WHERE id = ?", (user_id,))
        conn.commit()
    return {"ok": True}


@app.post("/api/admin/users/{user_id}/disable")
async def admin_disable_user(user_id: int, request: Request):
    require_admin(request)
    with get_db() as conn:
        row = conn.execute("SELECT username FROM users WHERE id = ?", (user_id,)).fetchone()
        if row and row["username"] == ADMIN_USER:
            raise HTTPException(status_code=400, detail="Cannot disable primary admin.")
        conn.execute("UPDATE users SET status = 'disabled' WHERE id = ?", (user_id,))
        conn.commit()
    return {"ok": True}


@app.post("/api/admin/users/{user_id}/role")
async def admin_set_role(user_id: int, payload: RolePayload, request: Request):
    require_admin(request)
    if payload.role not in ("admin", "user"):
        raise HTTPException(status_code=400, detail="Invalid role.")
    with get_db() as conn:
        row = conn.execute("SELECT username FROM users WHERE id = ?", (user_id,)).fetchone()
        if row and row["username"] == ADMIN_USER and payload.role != "admin":
            raise HTTPException(status_code=400, detail="Cannot demote primary admin.")
        conn.execute("UPDATE users SET role = ? WHERE id = ?", (payload.role, user_id))
        conn.commit()
    return {"ok": True}


@app.post("/api/admin/users/{user_id}/permissions")
async def admin_set_permissions(user_id: int, payload: PermissionsPayload, request: Request):
    require_admin(request)
    clean = [p for p in payload.permissions if p in ALL_PERMISSIONS]
    with get_db() as conn:
        conn.execute("UPDATE users SET permissions = ? WHERE id = ?", (json.dumps(clean), user_id))
        conn.commit()
    return {"ok": True, "permissions": clean}


@app.post("/api/admin/users/{user_id}/password")
async def admin_reset_password(user_id: int, payload: PasswordResetPayload, request: Request):
    require_admin(request)
    if len(payload.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")
    with get_db() as conn:
        conn.execute("UPDATE users SET password_hash = ? WHERE id = ?", (hash_password(payload.password), user_id))
        conn.commit()
    return {"ok": True}


@app.delete("/api/admin/users/{user_id}")
async def admin_delete_user(user_id: int, request: Request):
    require_admin(request)
    with get_db() as conn:
        row = conn.execute("SELECT username FROM users WHERE id = ?", (user_id,)).fetchone()
        if row and row["username"] == ADMIN_USER:
            raise HTTPException(status_code=400, detail="Cannot delete primary admin.")
        conn.execute("DELETE FROM users WHERE id = ?", (user_id,))
        conn.commit()
    return {"ok": True}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app:app", host="0.0.0.0", port=PORT, reload=False)
