from typing import List, Dict
from backend.services.search_service import search_web

SIGNAL_QUERIES = {
    "S1": "{company} hiring engineers developers",
    "S2": "{company} funding Series A B C investment",
    "S3": "{company} training learning development program",
    "S4": "{company} AI artificial intelligence adoption",
    "S5": "{company} infrastructure scaling servers cloud",
    "S6": "{company} new CEO CTO VP leadership announcement",
    "S7": "{company} new product launch release",
}


async def tool_signal_harvester(company: str) -> List[Dict]:
    """
    Fetch live signals about the company.
    Returns a list of {type, signal, source} dicts.
    """
    signals = []
    for signal_type, query_template in SIGNAL_QUERIES.items():
        query = query_template.format(company=company)
        try:
            results = await search_web(query)
            for result in results[:2]:
                snippet = result.get("snippet", "").strip()
                title   = result.get("title", "").strip()
                text    = snippet or title
                if text and len(text) > 20:
                    signals.append({
                        "type":   signal_type,
                        "signal": text,
                        "source": result.get("link", ""),
                    })
                    break  # one solid signal per category is enough
        except Exception as e:
            print(f"[SignalHarvester] Error on {signal_type}: {e}")

    return signals
