import os
import httpx
from typing import List, Dict

HUNTER_API_KEY = os.getenv("HUNTER_API_KEY", "")

async def find_emails_via_hunter(domain: str) -> List[Dict]:
    """Find and verify emails for a domain using Hunter.io."""
    if not HUNTER_API_KEY:
        return []

    url = f"https://api.hunter.io/v2/domain-search?domain={domain}&api_key={HUNTER_API_KEY}"
    
    async with httpx.AsyncClient(timeout=15) as client:
        try:
            response = await client.get(url)
            response.raise_for_status()
            data = response.json()
            
            leads = []
            for email in data.get("data", {}).get("emails", []):
                leads.append({
                    "name": f"{email.get('first_name', '')} {email.get('last_name', '')}".strip() or "Team Member",
                    "role": email.get("position", "Employee"),
                    "email": email.get("value")
                })
            return leads
        except Exception as e:
            print(f"[Hunter Service] Error: {e}")
            return []
