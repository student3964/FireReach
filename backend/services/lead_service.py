import os
import json
import httpx
from typing import List, Dict
from backend.services.search_service import search_web
from backend.services.hunter_service import find_emails_via_hunter
from backend.models import CompanySuggestion, LeadSuggestion, Signal

GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_MODEL   = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
GROQ_URL     = "https://api.groq.com/openai/v1/chat/completions"

async def _call_groq(system_prompt: str, user_prompt: str, is_json: bool = True) -> str:
    # Groq requires JSON instruction in prompt if json_object is used
    final_system_prompt = system_prompt
    if is_json and "json" not in system_prompt.lower():
        final_system_prompt += "\n\nCRITICAL: You must return ONLY valid JSON. No other text."

    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": GROQ_MODEL,
        "messages": [
            {"role": "system", "content": final_system_prompt},
            {"role": "user",   "content": user_prompt},
        ],
        "temperature": 0.1,
    }
    if is_json:
        payload["response_format"] = {"type": "json_object"}
    
    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(GROQ_URL, json=payload, headers=headers)
        if response.status_code != 200:
            print(f"[Groq Error] Status {response.status_code}: {response.text}")
        response.raise_for_status()
        return response.json()["choices"][0]["message"]["content"]

async def find_companies_from_icp(icp: str) -> List[CompanySuggestion]:
    """Discover 5-7 companies matching the ICP."""
    # 1. Generate search query
    query_prompt = f"Given this ICP: '{icp}', generate a single search query to find companies that fit this profile. Just the query, no quotes."
    search_query = await _call_groq("You are a search expert.", query_prompt, is_json=False)
    
    # 2. Search web
    search_results = await search_web(search_query.strip())
    if not search_results:
        print("[LeadService] No search results found for companies.")
        return []

    results_text = json.dumps(search_results)

    # 3. Parse into suggestions
    system_prompt = """
    Extract 5-7 companies from the search results that best fit the ICP.
    For each company, provide:
    - name
    - domain (the main website URL, clean)
    - description (one sentence why they fit)
    - signals (find 1-2 small 'live signals' from the snippet like "hiring", "just funded", "launched project")
    
    Format: {"companies": [{"name": "...", "domain": "...", "description": "...", "signals": [{"type": "...", "signal": "..."}]}]}
    """
    user_prompt = f"ICP: {icp}\nSearch Results: {results_text}"
    
    try:
        response_json = await _call_groq(system_prompt, user_prompt)
        data = json.loads(response_json)
        
        suggestions = []
        for c in data.get("companies", []):
            try:
                suggestions.append(CompanySuggestion(
                    name=c.get("name", "Unknown"),
                    domain=c.get("domain", ""),
                    description=c.get("description", ""),
                    signals=[Signal(type=s.get("type", "Info"), signal=s.get("signal", "")) for s in c.get("signals", [])]
                ))
            except Exception as pe:
                print(f"[LeadService] Skipping invalid company data: {pe}")
        return suggestions
    except Exception as e:
        print(f"[LeadService] Error parsing company suggestions: {e}")
        return []

async def find_leads_from_company(company_name: str, domain: str) -> List[LeadSuggestion]:
    """Find 3-5 leads with verified emails at a specific company."""
    # 1. Try Hunter.io first for high accuracy
    hunter_leads = await find_emails_via_hunter(domain)
    if hunter_leads:
        return [LeadSuggestion(**l) for l in hunter_leads[:5]]

    # 2. Fallback to Serper search and extractor
    search_queries = [
        f"site:{domain} email contact \"{company_name}\"",
        f"\"{company_name}\" head of management email contacts",
        f"site:linkedin.com/in/ \"{company_name}\" email"
    ]
    
    all_results = []
    for q in search_queries:
        try:
            res = await search_web(q)
            all_results.extend(res)
        except Exception as se:
            print(f"[LeadService] Search failed for query '{q}': {se}")
    
    if not all_results:
        print(f"[LeadService] No search results found for leads at {company_name}")
        return []

    results_text = json.dumps(all_results)

    # 3. Extract leads from search results
    system_prompt = """
    Extract 3-5 people who work at the given company with their real emails from the search results.
    Rules:
    - Only include people where an email address is explicitly found in the snippet.
    - Extract Name, Role, and Email.
    - If no email is found for a person, do NOT include them.
    - You must return ONLY valid JSON.
    - Format: {"leads": [{"name": "...", "role": "...", "email": "..."}]}
    """
    user_prompt = f"Company: {company_name} ({domain})\nSearch Results: {results_text}"
    
    try:
        response_json = await _call_groq(system_prompt, user_prompt)
        data = json.loads(response_json)
        
        leads = []
        seen_emails = set()
        for l in data.get("leads", []):
            email = l.get("email", "").lower().strip()
            if "@" in email and email not in seen_emails:
                leads.append(LeadSuggestion(
                    name=l.get("name", "Unknown"),
                    role=l.get("role", "Employee"),
                    email=email
                ))
                seen_emails.add(email)
        return leads
    except Exception as e:
        print(f"[LeadService] Error parsing lead suggestions: {e}")
        return []
