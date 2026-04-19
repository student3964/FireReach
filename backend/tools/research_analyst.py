import os
import httpx
from typing import List, Dict

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL   = os.getenv("GROQ_MODEL", "llama3-8b-8192")
GROQ_URL     = "https://api.groq.com/openai/v1/chat/completions"


async def tool_research_analyst(
    company: str,
    icp: str,
    signals: List[Dict],
) -> str:
    """Generate a 2-paragraph account research brief using Groq LLM."""
    signals_text = "\n".join(f"- [{s['type']}] {s['signal']}" for s in signals)

    system_prompt = (
        "You are a senior B2B account research analyst. "
        "Write tight, insightful account briefs that help sales reps understand "
        "why a prospect is a strong fit right now. "
        "Be specific, reference the signals, and stay under 150 words total."
    )

    user_prompt = f"""
Company: {company}
ICP / Our Offering: {icp}

Live Signals Detected:
{signals_text}

Write a 2-paragraph account brief:
- Paragraph 1: What the signals indicate about the company's growth trajectory and current challenges.
- Paragraph 2: Why our offering is directly relevant to their situation right now.

Be concise, sharp, and reference the actual signals.
"""

    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": GROQ_MODEL,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user",   "content": user_prompt},
        ],
        "max_tokens": 300,
        "temperature": 0.6,
    }

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(GROQ_URL, json=payload, headers=headers)
        response.raise_for_status()
        data = response.json()
        return data["choices"][0]["message"]["content"].strip()
