import os
from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from backend.models import OutreachRequest, DiscoveryCompaniesRequest, DiscoveryLeadsRequest, SendOutreachRequest, DraftOutreachResponse
from backend.agent  import run_firereach_draft, run_firereach_send
from backend.services.lead_service import find_companies_from_icp, find_leads_from_company

app = FastAPI(
    title="FireReach – Autonomous Outreach Engine",
    description="Agentic AI that researches companies and sends personalised outreach emails.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    # allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_origins=["https://fire-reach-two.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {"status": "ok", "service": "FireReach API"}


@app.get("/health")
async def health():
    return {
        "status":            "healthy",
        "groq_configured":   bool(os.getenv("GROQ_API_KEY")),
        "tavily_configured": bool(os.getenv("TAVILY_API_KEY")),
        "serper_configured": bool(os.getenv("SERPER_API_KEY")),
        "hunter_configured": bool(os.getenv("HUNTER_API_KEY")),
        "smtp_configured":   bool(os.getenv("SMTP_USERNAME") and os.getenv("SMTP_PASSWORD")),
    }


@app.post("/discover-companies")
async def discover_companies(request: DiscoveryCompaniesRequest):
    """Fetch 5-7 companies matching the ICP."""
    try:
        companies = await find_companies_from_icp(request.icp)
        return {"companies": companies}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Discovery error: {str(e)}")


@app.post("/discover-leads")
async def discover_leads(request: DiscoveryLeadsRequest):
    """Fetch leads with verified emails for a company."""
    try:
        leads = await find_leads_from_company(request.company_name, request.domain)
        return {"leads": leads}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Lead discovery error: {str(e)}")


@app.post("/draft-outreach", response_model=DraftOutreachResponse)
async def draft_outreach(request: OutreachRequest):
    """Run research and drafting pipeline (no send)."""
    if not request.company.strip() or not request.icp.strip():
        raise HTTPException(status_code=400, detail="Company and ICP are required.")
    
    try:
        result = await run_firereach_draft(
            company=request.company,
            icp=request.icp,
            sender_name=request.sender_name,
            sender_company=request.sender_company,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Drafting error: {str(e)}")


@app.post("/send-outreach")
async def send_outreach(request: SendOutreachRequest):
    """Execute final SMTP send."""
    try:
        result = run_firereach_send(
            to_email=request.to_email,
            subject=request.subject,
            body=request.body,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Send error: {str(e)}")
