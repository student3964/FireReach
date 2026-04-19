"""
FireReach Agent — orchestrates the full signal-to-outreach pipeline.

Pipeline:
  1. Signal Harvester   → live web signals
  2. Signal Verifier    → noise filtering
  3. Research Analyst   → Groq account brief
  4. Outreach Sender    → Groq email + SMTP send
"""

from backend.tools.signal_harvester import tool_signal_harvester
from backend.tools.signal_verifier  import tool_signal_verifier
from backend.tools.research_analyst import tool_research_analyst
from backend.tools.outreach_sender  import generate_outreach_draft, send_prepared_email


async def run_firereach_draft(
    company: str,
    icp: str,
    sender_name: str,
    sender_company: str,
) -> dict:
    """Run the research and drafting phase of the pipeline."""

    # Step 1 — Harvest
    print(f"[Agent] Harvesting signals for: {company}")
    raw_signals = await tool_signal_harvester(company)
    
    # Step 2 — Verify
    verified = tool_signal_verifier(raw_signals, company, icp)
    if not verified:
        verified = [{"type": "S7", "signal": f"{company} is actively growing its product and team."}]

    # Step 3 — Research
    print("[Agent] Generating research summary...")
    research_summary = await tool_research_analyst(company, icp, verified)

    # Step 4 — Draft
    print("[Agent] Generating outreach draft...")
    outreach = await generate_outreach_draft(
        company=company,
        icp=icp,
        signals=verified,
        research_summary=research_summary,
        sender_name=sender_name,
        sender_company=sender_company,
    )

    return {
        "signals":          verified,
        "research_summary": research_summary,
        "generated_email":  outreach["email_body"],
        "email_subject":    outreach["subject"],
    }


def run_firereach_send(to_email: str, subject: str, body: str) -> dict:
    """Run the final SMTP send phase."""
    print(f"[Agent] Sending final outreach to: {to_email}")
    send_result = send_prepared_email(to_email, subject, body)
    return send_result
