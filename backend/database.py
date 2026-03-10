from motor.motor_asyncio import AsyncIOMotorClient
from backend.config import settings

client: AsyncIOMotorClient | None = None
db = None


async def connect_db():
    global client, db
    if not settings.MONGO_URI:
        print("[DB] No MONGO_URI set — running without database")
        return
    client = AsyncIOMotorClient(settings.MONGO_URI)
    db = client.portfolio_db
    print("[DB] Connected to MongoDB Atlas")


async def close_db():
    global client
    if client:
        client.close()
        print("[DB] Disconnected from MongoDB")
