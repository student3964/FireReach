# 🔥 FireReach — Autonomous Outreach Command Center

FireReach is a high-precision, agentic outreach engine designed for autonomous account research and SMTP delivery. It transforms ICP strategies into verified leads and highly personalized emails through a multi-step "Command Center" workflow.

## 🚀 The Command Center Workflow
1. **Target Identification**: Define your Ideal Customer Profile (ICP).
2. **Signal Harvesting**: The agent discovers companies matching your ICP via real-time web signals.
3. **Lead Extraction**: Verified decision-makers are identified via Hunter.io and Serper.
4. **Agentic Research**: Deep-dive account intelligence gathering and signal verification.
5. **Human-in-the-Loop Review**: Refine the AI-generated draft in the side-by-side composer.
6. **SMTP Delivery**: Secure delivery via high-precision SMTP orchestration.

## ✨ Features
- **Review before sending** — generate a draft first, edit it, then send.
- **Dynamic Pipeline Tracker**: Real-time progress visualization with buffering indicators.
- **Decoupled Architecture**: Separate research and delivery phases for maximum control.
- **Verified Signals**: AI-driven signal classification (Hiring, Funding, AI Adoption, etc.).
- **Sender persona** — configure your name, company, and role

## 🛠️ Setup & Installation

### 1. Configure Environment
Create a `.env` file from the example and add your keys:
```env
GROQ_API_KEY=your_key
SERPER_API_KEY=your_key
HUNTER_API_KEY=your_key
TAVILY_API_KEY=your_key
SMTP_USERNAME=your_gmail@gmail.com
SMTP_PASSWORD=your_app_password
```

### 2. Launch Backend (FastAPI)
```bash
# From the root directory
python -m uvicorn backend.main:app --port 8000 --reload
```

### 3. Launch Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```

## 🛡️ Security
- **App Passwords**: FireReach requires a Google App Password for SMTP to avoid exposing your main account credentials.
- **Environment Protection**: Sensitive keys are managed via `.env` (excluded from Git).

---
