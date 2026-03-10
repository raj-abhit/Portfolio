import time
import httpx
from backend.config import settings

_cache = {"repos": [], "fetched_at": 0}
TTL_SECONDS = 6 * 3600  # 6 hours


async def get_github_repos() -> list[dict]:
    now = time.time()
    if _cache["repos"] and (now - _cache["fetched_at"]) < TTL_SECONDS:
        return _cache["repos"]

    try:
        url = f"https://api.github.com/users/{settings.GITHUB_USER}/repos"
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(url, params={"sort": "updated", "per_page": 30})
            resp.raise_for_status()
            repos = resp.json()

        _cache["repos"] = repos
        _cache["fetched_at"] = now
        print(f"[GitHub] Fetched {len(repos)} repos for {settings.GITHUB_USER}")
        return repos
    except Exception as e:
        print(f"[GitHub] Fetch failed: {e}")
        return _cache["repos"]  # return stale cache on failure


async def refresh_github_cache():
    await get_github_repos()
