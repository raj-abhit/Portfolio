import os
import uvicorn
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load .env before importing backend modules
load_dotenv()
os.chdir(os.path.dirname(os.path.abspath(__file__)))

from backend.config import settings
from backend.database import connect_db, close_db
from backend.routers import chat, visitors


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await connect_db()
    from backend.services.github_service import refresh_github_cache
    from backend.services.site_scraper import parse_site
    await refresh_github_cache()
    parse_site()
    print(f"[Server] Portfolio running on port {settings.PORT}")
    yield
    # Shutdown
    await close_db()


app = FastAPI(title="Abhit Raj Portfolio API", docs_url="/api/docs", lifespan=lifespan)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health check for UptimeRobot / Render
@app.get("/health")
async def health_check():
    return {"status": "ok"}

# API routers
app.include_router(chat.router, prefix="/api")
app.include_router(visitors.router, prefix="/api/visitor")

# Static files
app.mount("/css", StaticFiles(directory="css"), name="css")
app.mount("/js", StaticFiles(directory="js"), name="js")
app.mount("/assets", StaticFiles(directory="assets"), name="assets")
app.mount("/data", StaticFiles(directory="data"), name="data")

# Serve index.html for root
@app.get("/")
async def serve_root():
    return FileResponse("index.html")


if __name__ == "__main__":
    uvicorn.run("server:app", host="0.0.0.0", port=settings.PORT, reload=True)
