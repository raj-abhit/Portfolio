import os
from bs4 import BeautifulSoup

_cache = {"content": None}
INDEX_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "index.html")


def parse_site() -> dict:
    try:
        with open(INDEX_PATH, "r", encoding="utf-8") as f:
            soup = BeautifulSoup(f.read(), "html.parser")

        projects = []
        for item in soup.select(".proj-title"):
            projects.append(item.get_text(strip=True))

        skills = []
        for tag in soup.select(".tag"):
            skills.append(tag.get_text(strip=True))

        experience = []
        for item in soup.select(".exp-role"):
            experience.append(item.get_text(strip=True))

        stats = []
        for item in soup.select(".hstat"):
            num = item.select_one(".stat-number")
            label = item.select_one(".stat-label")
            if num and label:
                stats.append(f"{num.get_text(strip=True)} {label.get_text(strip=True)}")

        result = {
            "projects": projects,
            "skills": skills,
            "experience": experience,
            "stats": stats,
        }
        _cache["content"] = result
        print(f"[Scraper] Parsed site: {len(projects)} projects, {len(skills)} skills")
        return result
    except Exception as e:
        print(f"[Scraper] Parse failed: {e}")
        return _cache["content"] or {}


def get_site_content() -> dict:
    if _cache["content"]:
        return _cache["content"]
    return parse_site()
