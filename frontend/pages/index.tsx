import React, { useState, Fragment } from "react";
import Head from "next/head";
import OutreachEditor from "../components/OutreachEditor";
import ResearchBrief from "../components/ResearchBrief";
import DiscoveryWizard from "../components/DiscoveryWizard";
import ResultsPanel from "../components/ResultsPanel";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface FormData { company: string; icp: string; email: string; sender_name: string; sender_company: string; }
interface Signal { type: string; signal: string; }
interface Company { name: string; domain: string; description: string; signals: Signal[]; }
interface Lead { name: string; role: string; email: string; }
interface OutreachResult {
  signals: Signal[];
  research_summary: string;
  generated_email: string;
  email_subject: string;
}

type Step = "input" | "companies" | "leads" | "researching" | "review" | "complete";

export default function Home() {
  const [showLanding, setShowLanding] = useState(true);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [step, setStep] = useState<Step>("input");
  const [icp, setIcp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [companies, setCompanies] = useState<Company[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  // States for the draft review phase
  const [draft, setDraft] = useState<OutreachResult | null>(null);
  const [draftSubject, setDraftSubject] = useState("");
  const [draftBody, setDraftBody] = useState("");
  const [emailStatus, setEmailStatus] = useState<{ status: string, message: string } | null>(null);

  const findCompanies = async (icpVal: string) => {
    setLoading(true);
    setError(null);
    setIcp(icpVal);
    setCompanies([]);
    setLeads([]);
    setSelectedCompany(null);
    setSelectedLead(null);
    setDraft(null);
    try {
      const res = await fetch(`${API_URL}/discover-companies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ icp: icpVal }),
      });
      if (!res.ok) throw new Error("Failed to discover companies");
      const data = await res.json();
      setCompanies(data.companies);
      setStep("companies");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const findLeads = async (company: Company) => {
    setLoading(true);
    setError(null);
    setSelectedCompany(company);
    try {
      const res = await fetch(`${API_URL}/discover-leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company_name: company.name, domain: company.domain }),
      });
      if (!res.ok) throw new Error("Failed to discover leads");
      const data = await res.json();
      setLeads(data.leads);
      setStep("leads");
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLeadSelect = (lead: Lead) => {
    setSelectedLead(lead);
    handleGenerateDraft(lead);
  };

  const handleGenerateDraft = async (lead: Lead) => {
    setStep("researching");
    setLoading(true);
    setError(null);

    const data: FormData = {
      company: selectedCompany?.name || "",
      icp: icp,
      email: lead.email,
      sender_name: "Alex",
      sender_company: "FireReach"
    };

    try {
      const res = await fetch(`${API_URL}/draft-outreach`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || `HTTP ${res.status}`);
      }
      const result = await res.json();
      setDraft(result);
      setDraftSubject(result.email_subject);
      setDraftBody(result.generated_email);
      setStep("review");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Discovery error");
      setStep("leads");
    } finally {
      setLoading(false);
    }
  };

  const handleFinalSend = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/send-outreach`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to_email: selectedLead?.email,
          subject: draftSubject,
          body: draftBody,
        }),
      });
      const result = await res.json();
      setEmailStatus(result);
      setStep("complete");
    } catch (e: any) {
      alert("SMTP Send Failed: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>FireReach – Autonomous Outreach Command Center</title>
        <meta name="description" content="Agentic AI outreach engine." />
      </Head>

      <div className={`page ${showLanding ? 'landing-mode' : ''}`} data-theme={theme}>
        <div className="bg-grid" aria-hidden />
        <div className="bg-glow" aria-hidden />

        {showLanding ? (
          <div className="hero-section">
            <div className="hero-content glass">
              <div className="hero-badge">V1.0 LIVE</div>
              <h1>Precision Outreach <br /><span className="accent">Autonomous Agent</span></h1>
              <p>Research companies via live signals, extract verified decision makers, and orchestrate hyper-personalised outreach in minutes.</p>
              <div className="hero-actions">
                <button className="btn btn-hero" onClick={() => setShowLanding(false)}>
                  Launch Command Center →
                </button>
                <div className="hero-stats">
                  <div className="stat"><span>85%</span> Reponse Lift</div>
                  <div className="stat"><span>100+</span> Signals Verified</div>
                </div>
              </div>
            </div>
            <div className="hero-visual">
              <div className="visual-orb orb-1" />
              <div className="visual-orb orb-2" />
            </div>
          </div>
        ) : (
          <>
            <header className="header">
              <div className="logo" onClick={() => setShowLanding(true)} style={{ cursor: 'pointer' }}>
                <span className="logo-fire">🔥</span>
                <span className="logo-text">FireReach</span>
                <span className="logo-badge">COMMAND CENTER</span>
              </div>
              <div className="header-right">
                <button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
                  {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
                </button>
                <div className="status-pill"><span className="dot" />SYSTEM ACTIVE</div>
              </div>
            </header>

            <main className={`grid ${step === "review" ? "grid-full" : ""}`}>
              <aside className={step === "review" ? "aside-hidden" : ""}>
                {step === "input" && (
                  <div className="card glass">
                    <div className="card-header">
                      <div className="tag">PHASE 01</div>
                      <h2>Intelligence Input</h2>
                    </div>
                    <div className="field">
                      <label><span className="ltag">ICP</span>Target Strategy / Profile</label>
                      <textarea
                        value={icp}
                        onChange={(e) => setIcp(e.target.value)}
                        placeholder="e.g. Series B fintech startups in the US hiring security engineers."
                        rows={4}
                      />
                    </div>
                    <button
                      className="btn"
                      disabled={loading || !icp}
                      onClick={() => findCompanies(icp)}
                    >
                      {loading ? <span className="spinner" /> : "Discover Targets →"}
                    </button>
                  </div>
                )}

                {(step === "companies" || step === "leads" || step === "researching") && (
                  <div className="mini-card glass pulse-card">
                    <div className="card-header">
                      <div className="tag">AGENT STATUS</div>
                      <h3>
                        {step === "researching" ? "Analysing account..." : "Discovery Active..."}
                      </h3>
                    </div>
                    <div className="mini-info">
                      Search depth: <strong>High</strong><br />
                      Target: <strong>{selectedCompany?.name || "Pending..."}</strong>
                    </div>
                    <button className="btn-outline" onClick={() => setStep("input")}>← Cancel Mission</button>
                  </div>
                )}
              </aside>

              <div className="results">
                {/* Top Pipeline Tracker */}
                <div className="top-pipeline glass">
                  {[
                    { id: 'input', label: 'Discovery', step: 'input' },
                    { id: 'leads', label: 'Identification', step: 'leads' },
                    { id: 'researching', label: 'Research', step: 'researching' },
                    { id: 'review', label: 'Review', step: 'review' },
                    { id: 'complete', label: 'Delivery', step: 'complete' },
                  ].map((s, i, arr) => {
                    const isActive = step === s.id;
                    const isPast = arr.findIndex(x => x.id === step) > i;
                    return (
                      <React.Fragment key={s.id}>
                        <div className={`pipeline-node ${isActive ? "active" : ""} ${isPast ? "past" : ""}`}>
                          <div className="node-icon">
                            {isPast ? '✓' : i + 1}
                            {isActive && loading && <div className="buffering-ring" />}
                          </div>
                          <div className="node-label">{s.label}</div>
                        </div>
                        {i < arr.length - 1 && <div className={`pipeline-divider ${isPast ? 'past' : ''}`} />}
                      </React.Fragment>
                    );
                  })}
                </div>

                {step !== "review" && (
                  <div className="results-header">
                    <span className="results-label">
                      {step === "companies" ? "01 DISCOVERY RESULTS" :
                        step === "leads" ? `02 LEADS AT ${selectedCompany?.name.toUpperCase()}` :
                          step === "researching" ? "AGENT RESEARCHING..." : "COMMAND OUTPUT"}
                    </span>
                  </div>
                )}

                {(step === "companies" || step === "leads" || step === "researching") ? (
                  <DiscoveryWizard
                    step={step === "researching" ? "leads" : step as any}
                    companies={companies}
                    leads={leads}
                    loading={loading}
                    error={error}
                    icp={icp}
                    onCompanySelect={findLeads}
                    onLeadSelect={handleLeadSelect}
                  />
                ) : step === "review" ? (
                  <div className="review-layout">
                    <div className="review-left">
                      <ResearchBrief
                        company={selectedCompany?.name || ""}
                        signals={draft?.signals || []}
                        researchSummary={draft?.research_summary || ""}
                      />
                    </div>
                    <div className="review-right">
                      <OutreachEditor
                        subject={draftSubject}
                        body={draftBody}
                        onSubjectChange={setDraftSubject}
                        onBodyChange={setDraftBody}
                        onSend={handleFinalSend}
                        loading={loading}
                      />
                    </div>
                  </div>
                ) : step === "complete" ? (
                  <div className="complete-view">
                    <div className={`mission-display glass ${emailStatus?.status}`}>
                      <div className="mission-circle">
                        {emailStatus?.status === 'sent' ? '✓' : '!'}
                      </div>
                      <div className="mission-text">
                        <div className="mission-title">Mission {emailStatus?.status === 'sent' ? 'Successful' : 'Failed'}</div>
                        <div className="mission-desc">{emailStatus?.message}</div>
                      </div>

                      {emailStatus?.status === 'failed' && (
                        <div className="trouble-tip glass">
                          <strong>Deployment Error Checklist:</strong>
                          <ul>
                            <li>Verify <strong>Google App Password</strong> (Not standard password)</li>
                            <li>Check if <strong>2FA</strong> is enabled on your Gmail account</li>
                            <li>Ensure <strong>SMTP_SERVER</strong> is set to <code>smtp.gmail.com</code></li>
                          </ul>
                        </div>
                      )}

                      <button className="btn" style={{ marginTop: "48px", width: "100%" }} onClick={() => setStep("input")}>Return to Command →</button>
                    </div>
                  </div>
                ) : (
                  <ResultsPanel data={null} loading={loading} error={error} />
                )}
              </div>
            </main>
          </>
        )}
      </div>

      <style jsx>{`
        .grid-full { grid-template-columns: 1fr !important; }
        .aside-hidden { display: none !important; }
        .review-layout { display: grid; grid-template-columns: 450px 1fr; gap: 40px; height: calc(100vh - 200px); animation: fadeIn 0.5s ease both; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        
        .complete-view { display: flex; align-items: center; justify-content: center; padding: 100px 0; }
        .status-box { background: var(--bg-card); border: 1px solid var(--border); border-radius: var(--radius); padding: 48px; text-align: center; max-width: 500px; width: 100%; }
        .status-box.sent { border-color: #27c93f; box-shadow: 0 0 30px rgba(39,201,63,0.1); }
        .status-box.failed { border-color: #ff5f56; box-shadow: 0 0 30px rgba(255,95,86,0.1); }
        .status-title { font-size: 24px; font-weight: 800; margin-bottom: 8px; }
        .status-msg { color: var(--text-dim); line-height: 1.6; margin-bottom: 24px; }
        .trouble-tip { background: rgba(255,255,255,0.03); border: 1px solid var(--border); border-radius: 8px; padding: 16px; font-size: 13px; color: var(--text-muted); line-height: 1.6; text-align: left; }
        .trouble-tip strong { color: var(--text); display: block; margin-bottom: 4px; }
        .trouble-tip a { color: var(--accent); text-decoration: none; font-weight: 600; }
        .trouble-tip a:hover { text-decoration: underline; }
        
        .pulse-card { border-color: var(--accent); transition: all 0.5s; animation: pulseBorder 2s infinite alternate; }
        @keyframes pulseBorder { from { border-color: var(--border); } to { border-color: var(--accent); } }
      `}</style>

        <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --bg:#030407; --bg-card:#0a0c14; --bg-input:#0f121a;
          --border:#1e2231; 
          --accent:#c77dff; --accent-secondary:#ff7aa2; --accent-blue:#4cc9f0;
          --accent-dim:rgba(199,125,255,0.1);
          --text:#f5f7fa; --text-muted:#64748b; --text-dim:#94a3b8;
          --font-display:'Outfit',sans-serif; --font-mono:'JetBrains Mono',monospace;
          --radius:14px;
          --grad-cosmic: linear-gradient(135deg, #c77dff 0%, #ff7aa2 50%, #4cc9f0 100%);
        }
        .page[data-theme='light'] {
          --bg:#f8f9fc; --bg-card:#ffffff; --bg-input:#f1f5f9;
          --border:#e2e8f0; 
          --text:#0f172a; --text-muted:#64748b; --text-dim:#475569;
          --accent-dim:rgba(199,125,255,0.05);
        }
        
        html,body { background:var(--bg); color:var(--text); font-family:var(--font-display); min-height:100vh; -webkit-font-smoothing:antialiased; overflow-x:hidden; transition: background 0.3s, color 0.3s; }
        ::selection { background:var(--accent); color:#fff; }
        
        .glass { background: rgba(255,255,255,0.03); backdrop-filter: blur(12px); border: 1px solid rgba(255,255,255,0.1); box-shadow: 0 8px 32px 0 rgba(0,0,0,0.37); }
        .page[data-theme='light'] .glass { background: rgba(255,255,255,0.7); border: 1px solid rgba(0,0,0,0.05); box-shadow: 0 8px 32px 0 rgba(31,38,135,0.07); }

        .theme-toggle { background:var(--bg-input); border:1px solid var(--border); border-radius:100px; padding:6px 14px; color:var(--text); font-size:12px; font-weight:600; cursor:pointer; transition:all 0.2s; font-family:var(--font-mono); }
        .theme-toggle:hover { border-color:var(--accent); transform:scale(1.05); }

        .btn-outline { width:100%; background:transparent; border:1px solid var(--border); border-radius:var(--radius); color:var(--text-dim); cursor:pointer; font-family:var(--font-mono); font-size:11px; font-weight:700; padding:12px; margin-top:16px; transition: all 0.2s; text-transform:uppercase; letter-spacing:0.05em; }
        .btn-outline:hover { border-color:var(--accent); color:var(--accent); background:rgba(199,125,255,0.05); }
        .btn { width:100%; height:48px; background:var(--grad-cosmic); border:none; border-radius:var(--radius); color:#fff; font-size:14px; font-weight:700; cursor:pointer; transition:all .3s cubic-bezier(0.16,1,0.3,1); display:flex; align-items:center; justify-content:center; gap:10px; box-shadow: 0 4px 20px rgba(199,125,255,0.3); }
        .btn:hover:not(:disabled) { transform:translateY(-2px); box-shadow: 0 8px 30px rgba(199,125,255,0.5); filter: brightness(1.1); }
        .btn:disabled { opacity:.5; cursor:not-allowed; box-shadow: none; }
        
        .card { background:var(--bg-card); border:1px solid var(--border); border-radius:var(--radius); padding:28px; transition: all 0.3s; }
        .card.glass { background: rgba(255,255,255,0.02); backdrop-filter: blur(14px); border: 1px solid rgba(255,255,255,0.05); box-shadow: 0 20px 50px rgba(0,0,0,0.5); animation: cardPop 0.6s cubic-bezier(0.16, 1, 0.3, 1); }
        @keyframes cardPop { from { opacity:0; transform:scale(0.95) translateY(10px); } to { opacity:1; transform:scale(1) translateY(0); } }
        .card-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:24px; }
        .tag { font-family:var(--font-mono); font-size:9px; font-weight:700; color:var(--accent); border:1px solid var(--accent); padding:2px 8px; border-radius:4px; letter-spacing:.15em; }
        h2 { font-size:22px; font-weight:800; letter-spacing:-.02em; }
        
        .field { margin-bottom:24px; }
        label { display:block; font-size:12px; font-weight:600; color:var(--text-dim); margin-bottom:12px; display:flex; align-items:center; gap:8px; }
        .ltag { font-family:var(--font-mono); font-size:9px; color:var(--accent-blue); background:rgba(76,201,240,0.1); padding:1px 6px; border-radius:3px; }
        
        textarea { width:100%; background:var(--bg-input); border:1px solid var(--border); border-radius:10px; padding:16px; font-size:14px; color:var(--text); font-family:inherit; resize:none; transition:all .2s; outline:none; }
        textarea:focus { border-color:var(--accent); background:rgba(199,125,255,0.02); box-shadow: 0 0 0 4px rgba(199,125,255,0.1); }
        
        .mini-card { background:var(--bg-card); border:1px solid var(--border); border-radius:var(--radius); padding:24px; transition: background 0.3s; }
        .mini-info { font-size:13px; color:var(--text-dim); line-height:1.6; margin-top:12px; }

        /* Top Pipeline Styles */
        .top-pipeline { display: flex; align-items: center; justify-content: space-between; padding: 20px 40px; border-radius: 100px; margin-bottom: 40px; position: sticky; top: 20px; z-index: 10; }
        .pipeline-node { display: flex; flex-direction: column; align-items: center; gap: 8px; position: relative; z-index: 2; }
        .node-icon { position: relative; width: 32px; height: 32px; border-radius: 50%; background: var(--bg-input); border: 2px solid var(--border); display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 800; color: var(--text-muted); transition: all 0.4s; font-family: var(--font-mono); }
        .node-label { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; transition: all 0.4s; }
        
        .buffering-ring { position: absolute; inset: -4px; border: 2px solid transparent; border-top-color: var(--accent); border-radius: 50%; animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }

        .pipeline-node.active .node-icon { background: var(--grad-cosmic); border-color: transparent; color: white; transform: scale(1.15); }
        .pipeline-node.active .node-label { color: var(--accent); }
        .pipeline-node.past .node-icon { background: var(--accent-blue); border-color: transparent; color: white; }
        .pipeline-node.past .node-label { color: var(--accent-blue); }
        
        .pipeline-divider { flex: 1; height: 2px; background: var(--border); margin: 0 -10px; transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1); transform-origin: left; }
        .pipeline-divider.past { background: var(--accent-blue); }

        /* Enhanced Complete View */
        .complete-view { display: flex; align-items: center; justify-content: center; padding: 60px 0; animation: fadeIn 0.8s ease both; }
        .mission-display { padding: 60px; border-radius: 32px; text-align: center; max-width: 600px; width: 100%; display: flex; flex-direction: column; align-items: center; gap: 32px; }
        .mission-circle { width: 100px; height: 100px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 48px; border: 4px solid currentColor; animation: popIn 0.6s cubic-bezier(0.17, 0.67, 0.83, 0.67) both; }
        @keyframes popIn { from { opacity: 0; transform: scale(0.5); } to { opacity: 1; transform: scale(1); } }
        
        .mission-display.sent { color: #27c93f; border-color: rgba(39,201,63,0.3); }
        .mission-display.sent .mission-circle { box-shadow: 0 0 40px rgba(39,201,63,0.4); }
        .mission-display.failed { color: #ff5f56; border-color: rgba(255,95,86,0.3); }
        .mission-display.failed .mission-circle { box-shadow: 0 0 40px rgba(255,95,86,0.4); }

        .mission-title { font-size: 32px; font-weight: 800; margin-bottom: 12px; color: var(--text); }
        .mission-desc { color: var(--text-dim); line-height: 1.6; font-size: 16px; }
        
        .trouble-tip { background: rgba(0,0,0,0.2); border: 1px solid var(--border); border-radius: 16px; padding: 24px; text-align: left; margin-top: 24px; width: 100%; color: var(--text-dim); font-size: 14px; }
        .trouble-tip strong { color: var(--text); display: block; margin-bottom: 12px; }
        .trouble-tip ul { padding-left: 20px; }
        .trouble-tip li { margin-bottom: 8px; }
        .trouble-tip code { background: rgba(255,255,255,0.1); padding: 2px 6px; border-radius: 4px; font-family: var(--font-mono); color: var(--accent-blue); }
      `}</style>
        <style jsx>{`
        .page { max-width:1280px; margin:0 auto; padding:0 24px 80px; position: relative; z-index: 1; min-height: 100vh; }
        .page.landing-mode { padding: 0; max-width: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; }
        
        .bg-grid { position:fixed; inset:0; background-image:linear-gradient(rgba(199,125,255,.015) 1px,transparent 1px),linear-gradient(90deg,rgba(199,125,255,.015) 1px,transparent 1px); background-size:48px 48px; pointer-events:none; z-index:0; }
        .bg-glow { position: fixed; inset: 0; background: radial-gradient(circle at 50% 50%, #0a0c1a 0%, #030407 100%); z-index: -1; }
        
        /* Hero Section */
        .hero-section { position: relative; display: flex; align-items: center; justify-content: center; width: 100%; max-width: 1200px; padding: 40px; z-index: 10; gap: 80px; }
        .hero-content { padding: 60px; border-radius: 40px; max-width: 650px; text-align: left; animation: fadeIn 1s ease both; }
        .hero-badge { display: inline-block; background: rgba(199,125,255,0.1); border: 1px solid var(--accent); color: var(--accent); padding: 4px 12px; border-radius: 100px; font-family: var(--font-mono); font-size: 10px; font-weight: 800; letter-spacing: 0.1em; margin-bottom: 24px; animation: fadeInDown 0.8s ease backwards; }
        .hero-section h1 { font-size: 64px; margin-bottom: 24px; animation: fadeInUp 0.8s ease 0.2s backwards; }
        .hero-section p { font-size: 18px; line-height: 1.6; color: var(--text-dim); margin-bottom: 40px; animation: fadeInUp 0.8s ease 0.4s backwards; }
        
        .hero-actions { display: flex; align-items: center; gap: 32px; animation: fadeInUp 0.8s ease 0.6s backwards; }
        .btn-hero { padding: 0 40px; font-size: 16px; height: 56px; border-radius: 20px; width: auto !important; }
        
        .hero-stats { display: flex; gap: 24px; }
        .stat { color: var(--text-muted); font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.1em; display: flex; flex-direction: column; }
        .stat span { color: var(--text); font-size: 20px; font-weight: 800; letter-spacing: -0.02em; }
        
        /* Cosmic Visuals */
        .hero-visual { position: absolute; inset: 0; z-index: -1; overflow: hidden; pointer-events: none; }
        .visual-orb { position: absolute; border-radius: 50%; filter: blur(80px); opacity: 0.4; animation: float 20s infinite alternate; }
        .orb-1 { width: 600px; height: 600px; background: var(--accent); top: -200px; right: -100px; }
        .orb-2 { width: 500px; height: 500px; background: var(--accent-blue); bottom: -150px; left: -100px; animation-delay: -5s; }
        
        @keyframes float { 0% { transform: translate(0, 0); } 100% { transform: translate(50px, 100px); } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeInDown { from { opacity: 0; transform: translateY(-30px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
        <style jsx>{`
        .page { max-width:1280px; margin:0 auto; padding:0 24px 80px; }
        .bg-grid { position:fixed; inset:0; background-image:linear-gradient(rgba(199,125,255,.015) 1px,transparent 1px),linear-gradient(90deg,rgba(199,125,255,.015) 1px,transparent 1px); background-size:48px 48px; pointer-events:none; z-index:0; }
        .header { position:relative; z-index:1; display:flex; align-items:center; justify-content:space-between; padding:24px 0 32px; border-bottom:1px solid var(--border); margin-bottom:48px; }
        .logo { display:flex; align-items:center; gap:10px; }
        .logo-fire { font-size:22px; filter: hue-rotate(240deg) brightness(1.2); }
        .logo-text { font-size:20px; font-weight:800; letter-spacing:-.02em; background:var(--grad-cosmic); -webkit-background-clip:text; -webkit-text-fill-color:transparent; }
        .logo-badge { font-family:var(--font-mono); font-size:9px; font-weight:600; color:var(--accent); border:1px solid var(--accent); padding:2px 6px; border-radius:3px; letter-spacing:.1em; }
        .header-right { display:flex; align-items:center; gap:24px; }
        .status-pill { display:flex; align-items:center; gap:6px; font-family:var(--font-mono); font-size:10px; font-weight:700; color:var(--accent-blue); letter-spacing:.1em; }
        .dot { width:7px; height:7px; border-radius:50%; background:var(--accent-blue); animation:pulse 2s ease-in-out infinite; box-shadow: 0 0 8px var(--accent-blue); }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
        .eyebrow { font-family:var(--font-mono); font-size:11px; font-weight:600; color:var(--accent-secondary); letter-spacing:.2em; margin-bottom:18px; }
        h1 { font-size:clamp(36px,5vw,62px); font-weight:800; line-height:1.08; letter-spacing:-.03em; margin-bottom:20px; }
        .accent { background: var(--grad-cosmic); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        p { font-size:16px; color:var(--text-dim); max-width:500px; line-height:1.7; }
        .grid { position:relative; z-index:1; display:grid; grid-template-columns:380px 1fr; gap:32px; align-items:start; }
        aside { display:flex; flex-direction:column; gap:16px; }
        .pipeline-card { background:var(--bg-card); border:1px solid var(--border); border-radius:var(--radius); padding:20px; }
        .pipeline-title { font-size:11px; font-weight:700; letter-spacing:.15em; text-transform:uppercase; color:var(--text-muted); margin-bottom:16px; font-family:var(--font-mono); }
        .pipe-step { display:flex; align-items:flex-start; gap:12px; position:relative; padding-bottom:2px; }
        .pipe-step + .pipe-step { margin-top:16px; }
        .pipe-icon { font-size:14px; color:var(--accent); width:18px; text-align:center; margin-top:1px; flex-shrink:0; }
        .pipe-name { font-size:13px; font-weight:600; color:var(--text); line-height:1.4; transition: all 0.3s; }
        .pipe-line { position:absolute; left:8px; top:22px; bottom:-16px; width:1px; background:var(--border); }
        .results-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:16px; }
        .results-label { font-family:var(--font-mono); font-size:10px; font-weight:700; letter-spacing:.2em; color:var(--text-muted); }
        @media(max-width:900px) { .grid { grid-template-columns:1fr; } h1 { font-size:36px; } }
      `}</style>
      </>
      );
}
