import uuid
from fastapi import APIRouter
from backend.models import ChatRequest, ChatResponse
from backend.services.groq_service import call_groq
from backend.services.prompt_builder import build_system_prompt
from backend.services.github_service import get_github_repos
from backend.services.site_scraper import get_site_content
from backend.database import db

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    # Build dynamic system prompt
    repos = await get_github_repos()
    site = get_site_content()
    system_prompt = await build_system_prompt(github_repos=repos, site_content=site)

    # Build messages array
    messages = [{"role": "system", "content": system_prompt}]
    for msg in req.history[-20:]:  # limit history to last 20 messages
        messages.append({"role": msg.get("role", "user"), "content": msg.get("content", "")})
    messages.append({"role": "user", "content": req.message})

    # Call Groq
    result = await call_groq(messages)
    reply = result["content"]

    # Generate session_id if not provided
    session_id = req.session_id or f"s_{uuid.uuid4().hex[:12]}"

    # Store conversation in MongoDB (if connected)
    if db is not None:
        try:
            await db.conversations.update_one(
                {"session_id": session_id},
                {
                    "$setOnInsert": {
                        "visitor_id": req.visitor_id,
                        "started_at": __import__("datetime").datetime.utcnow(),
                        "model_used": "llama-3.3-70b-versatile",
                    },
                    "$push": {
                        "messages": {
                            "$each": [
                                {"role": "user", "content": req.message, "timestamp": __import__("datetime").datetime.utcnow()},
                                {"role": "assistant", "content": reply, "timestamp": __import__("datetime").datetime.utcnow()},
                            ]
                        }
                    },
                    "$inc": {"message_count": 2},
                },
                upsert=True,
            )
        except Exception as e:
            print(f"[DB] Failed to store conversation: {e}")

    return ChatResponse(reply=reply, session_id=session_id)
