from typing import List, Dict


def tool_signal_verifier(
    signals: List[Dict],
    company: str,
    icp: str,
) -> List[Dict]:
    """
    Filter noisy or irrelevant signals.
    - Removes signals that are too short
    - Deduplicates by normalised text
    - Caps output at 6 signals
    """
    seen   = set()
    output = []

    for item in signals:
        text = item.get("signal", "").strip()
        if len(text) < 15:
            continue
        norm = text.lower()
        if norm in seen:
            continue
        seen.add(norm)
        output.append({"type": item.get("type", ""), "signal": text})

    return output[:6]
