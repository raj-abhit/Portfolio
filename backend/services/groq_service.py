import httpx
from backend.config import settings

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"


async def call_groq(messages: list[dict], model: str = "llama-3.3-70b-versatile") -> dict:
    async with httpx.AsyncClient(timeout=30.0) as client:
        response = await client.post(
            GROQ_URL,
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {settings.GROQ_API_KEY}",
            },
            json={
                "model": model,
                "max_tokens": 400,
                "messages": messages,
            },
        )
        response.raise_for_status()
        data = response.json()
        return {
            "content": data["choices"][0]["message"]["content"],
            "usage": data.get("usage", {}),
        }
