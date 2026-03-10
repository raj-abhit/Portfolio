import uuid
from datetime import datetime
from fastapi import APIRouter, Request
from backend.models import VisitorRegister, VisitorTrack, VisitorEmail
from backend.database import db

router = APIRouter()


def _parse_device(ua: str) -> str:
    ua_lower = ua.lower()
    if any(k in ua_lower for k in ("mobile", "android", "iphone", "ipad")):
        return "mobile"
    return "desktop"


@router.post("/register")
async def register_visitor(req: VisitorRegister, request: Request):
    visitor_id = req.visitor_id or f"v_{uuid.uuid4().hex[:12]}"
    ip = request.headers.get("x-forwarded-for", request.client.host if request.client else "unknown")
    ua = request.headers.get("user-agent", "")

    if db is not None:
        try:
            await db.visitors.update_one(
                {"visitor_id": visitor_id},
                {
                    "$setOnInsert": {
                        "visitor_id": visitor_id,
                        "ip": ip.split(",")[0].strip(),
                        "user_agent": ua,
                        "device_type": _parse_device(ua),
                        "first_seen": datetime.utcnow(),
                        "pages_viewed": [],
                        "email": None,
                        "referrer": req.referrer,
                    },
                    "$set": {"last_seen": datetime.utcnow()},
                    "$inc": {"total_visits": 1},
                },
                upsert=True,
            )
        except Exception as e:
            print(f"[DB] Visitor register failed: {e}")

    return {"visitor_id": visitor_id}


@router.post("/track")
async def track_page(req: VisitorTrack):
    if db is not None:
        try:
            await db.visitors.update_one(
                {"visitor_id": req.visitor_id},
                {
                    "$addToSet": {"pages_viewed": req.page},
                    "$set": {"last_seen": datetime.utcnow()},
                },
            )
        except Exception as e:
            print(f"[DB] Visitor track failed: {e}")
    return {"ok": True}


@router.post("/email")
async def capture_email(req: VisitorEmail):
    if db is not None:
        try:
            await db.visitors.update_one(
                {"visitor_id": req.visitor_id},
                {"$set": {"email": req.email}},
            )
        except Exception as e:
            print(f"[DB] Email capture failed: {e}")
    return {"ok": True}
