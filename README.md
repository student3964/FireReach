# 🔥 FireReach — Autonomous Outreach Command Center

FireReach is a high-precision, agentic outreach engine designed for autonomous account research and SMTP delivery. It transforms ICP strategies into verified leads and highly personalized emails through a multi-step "Command Center" workflow.

![FireReach Command Center](https://preview.redd.it/v5e5u0b1l2j51.png?auto=webp&s=ed73e73b22c833213a89e09d1b09228d486d30b9) *Visual representation of the Cosmic UI concept.*

## 🚀 The Command Center Workflow
1. **Target Identification**: Define your Ideal Customer Profile (ICP).
2. **Signal Harvesting**: The agent discovers companies matching your ICP via real-time web signals.
3. **Lead Extraction**: Verified decision-makers are identified via Hunter.io and Serper.
4. **Agentic Research**: Deep-dive account intelligence gathering and signal verification.
5. **Human-in-the-Loop Review**: Refine the AI-generated draft in the side-by-side composer.
6. **SMTP Delivery**: Secure delivery via high-precision SMTP orchestration.

## ✨ Premium Features
- **Cosmic Glass UI**: Advanced glassmorphism with dark/light mode support.
- **Dynamic Pipeline Tracker**: Real-time progress visualization with buffering indicators.
- **Decoupled Architecture**: Separate research and delivery phases for maximum control.
- **Verified Signals**: AI-driven signal classification (Hiring, Funding, AI Adoption, etc.).

## 🛠️ Setup & Installation

### 1. Configure Environment
Create a `.env` file from the example and add your keys:
```env
GROQ_API_KEY=your_key
SERPER_API_KEY=your_key
HUNTER_API_KEY=your_key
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
# Access at http://localhost:3000
```

## 📡 API Endpoints

### `POST /draft-outreach`
Researches the account and generates a personalized draft.
```json
{
  "company": "Datadog",
  "icp": "Series C fintech startups looking for observability",
  "email": "lead@datadoghq.com"
}
```

### `POST /send-outreach`
Executes the final SMTP send.
```json
{
  "to_email": "lead@datadoghq.com",
  "subject": "Observation on your recent hiring...",
  "body": "..."
}
```

## 🛡️ Security
- **App Passwords**: FireReach requires a Google App Password for SMTP to avoid exposing your main account credentials.
- **Environment Protection**: Sensitive keys are managed via `.env` (excluded from Git).

---
*Built with ❤️ by the FireReach Team*
