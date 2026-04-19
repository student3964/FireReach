import os
import httpx
from typing import List, Dict
from backend.services.email_service import send_email

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL   = os.getenv("GROQ_MODEL", "llama3-8b-8192")
GROQ_URL     = "https://api.groq.com/openai/v1/chat/completions"


async def generate_outreach_draft(
    company: str,
    icp: str,
    signals: List[Dict],
    research_summary: str,
    sender_name: str,
    sender_company: str,
) -> Dict:
    """Generate a personalised outreach email and subject draft."""
    signals_text = "\n".join(f"- {s['signal']}" for s in signals)

    system_prompt = (
        "You are a world-class B2B sales copywriter. "
        "Write short, human, non-salesy cold outreach emails. "
        "No subject line fluff, no bullet lists, no buzzwords. "
        "Sound like a smart human, not a bot."
    )

    user_prompt = f"""
Write a cold outreach email from {sender_name} at {sender_company}.

Target Company: {company}
Our Offering: {icp}

Account Research:
{research_summary}

Key Signals to Reference (pick 2-3 most relevant):
{signals_text}

Requirements:
- 2 short paragraphs max
- Open with a specific signal observation (NOT "I hope this email finds you well")
- Paragraph 1: connect the signal to a challenge the company likely faces
- Paragraph 2: briefly introduce our offering and propose a 15-min call
- Sign off naturally as {sender_name}
- Total length: under 120 words
- No subject line in the body

Return ONLY the email body. No preamble.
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
        "max_tokens": 250,
        "temperature": 0.75,
    }

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(GROQ_URL, json=payload, headers=headers)
        response.raise_for_status()
        email_body = response.json()["choices"][0]["message"]["content"].strip()

    subject = await _generate_subject(company, signals, headers)
    return {"email_body": email_body, "subject": subject}


def send_prepared_email(to_email: str, subject: str, body: str) -> Dict:
    """Execute the final SMTP send."""
    return send_email(to_address=to_email, subject=subject, body=body)


async def _generate_subject(company: str, signals: List[Dict], headers: dict) -> str:
    top = signals[0]["signal"] if signals else f"{company} growth"
    payload = {
        "model": GROQ_MODEL,
        "messages": [{
            "role": "user",
            "content": (
                f"Write a short cold email subject line (max 8 words) for an outreach to {company}. "
                f"Context: {top}. No clickbait. Sound human. Return ONLY the subject line."
            ),
        }],
        "max_tokens": 30,
        "temperature": 0.7,
    }
    async with httpx.AsyncClient(timeout=15) as client:
        response = await client.post(
            "https://api.groq.com/openai/v1/chat/completions",
            json=payload,
            headers=headers,
        )
        response.raise_for_status()
        return response.json()["choices"][0]["message"]["content"].strip().strip('"')
