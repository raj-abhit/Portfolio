from pydantic import BaseModel


class ChatRequest(BaseModel):
    message: str
    visitor_id: str = ""
    session_id: str = ""
    history: list[dict] = []


class ChatResponse(BaseModel):
    reply: str
    session_id: str


class VisitorRegister(BaseModel):
    visitor_id: str | None = None
    referrer: str = ""


class VisitorTrack(BaseModel):
    visitor_id: str
    page: str


class VisitorEmail(BaseModel):
    visitor_id: str
    email: str
