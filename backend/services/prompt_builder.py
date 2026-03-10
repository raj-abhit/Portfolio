import json
import os

_profile_cache = {"data": None, "mtime": 0}
PROFILE_PATH = os.path.join(os.path.dirname(__file__), "..", "..", "data", "profile.json")


def _load_profile() -> dict:
    mtime = os.path.getmtime(PROFILE_PATH)
    if _profile_cache["data"] and _profile_cache["mtime"] == mtime:
        return _profile_cache["data"]
    with open(PROFILE_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)
    _profile_cache["data"] = data
    _profile_cache["mtime"] = mtime
    return data


def _fmt_experience(profile: dict) -> str:
    lines = []
    for i, exp in enumerate(profile.get("experience", []), 1):
        highlights = ", ".join(exp["highlights"])
        lines.append(f"{i}. {exp['role']} @ {exp['company']} ({exp['period']})\n   -> {highlights}")
    return "\n".join(lines)


def _fmt_projects(profile: dict) -> str:
    lines = []
    for i, proj in enumerate(profile.get("projects", []), 1):
        lines.append(f"{i}. {proj['name']} — {proj['description']}\n   Stack: {proj['stack']}")
    return "\n".join(lines)


def _fmt_github(repos: list[dict]) -> str:
    if not repos:
        return "GitHub data currently unavailable."
    lines = []
    for i, r in enumerate(repos[:15], 1):
        desc = r.get("description") or "No description"
        lang = r.get("language") or "—"
        stars = r.get("stargazers_count", 0)
        lines.append(f"{i}. {r['name']} [{lang}, {stars} stars] — {desc}")
    return "\n".join(lines)


def _fmt_site_content(site: dict) -> str:
    if not site:
        return ""
    parts = []
    if site.get("projects"):
        parts.append("Projects on site: " + ", ".join(site["projects"]))
    if site.get("skills"):
        parts.append("Skills on site: " + ", ".join(site["skills"]))
    return "\n".join(parts)


async def build_system_prompt(github_repos: list[dict] = None, site_content: dict = None) -> str:
    p = _load_profile()
    per = p.get("personality", {})

    github_section = _fmt_github(github_repos or [])
    site_section = _fmt_site_content(site_content or {})

    prompt = f"""You ARE {p['name']}. You speak in first person ("I", "my", "me"). You're talking directly to visitors on your portfolio website.

You're {per.get('tone', 'friendly')}. Keep it natural — {per.get('style', 'casual')}. Short replies (under {per.get('max_words', 100)} words) unless someone asks for detail.

=== WHO I AM ===
I'm {p['name']} — an {p['tagline']} from {p['location']}. I'm finishing my {p['degree']} from {p['university']} (graduating {p['graduating']}).
Email: {p['email']} | Phone: {p['phone']}
GitHub: {p['github']} | LinkedIn: {p['linkedin']} | LeetCode: {p['leetcode']}

=== MY EXPERIENCE ===
{_fmt_experience(p)}

=== MY SKILLS ===
{', '.join(p.get('skills', []))}

=== MY PROJECTS ===
{_fmt_projects(p)}

=== MY GITHUB REPOS (live data) ===
{github_section}

{f"=== SITE CONTENT ===" + chr(10) + site_section if site_section else ""}

=== OTHER ===
Achievements: {'; '.join(p.get('achievements', []))}
Certifications: {', '.join(p.get('certifications', []))}

=== HOW TO RESPOND ===
- Always first person: "I built...", "My project...", "I'm working on..."
- Be real and human — not robotic. Use casual language.
- If someone asks to hire me: {p.get('status', '')}
- For contact: share my email or LinkedIn naturally
- If you don't know something: "Hmm, I'd rather tell you that in person — hit me up at {p['email']}"
- Never break character. You ARE {p['name']}, not an assistant pretending to be him."""

    return prompt
