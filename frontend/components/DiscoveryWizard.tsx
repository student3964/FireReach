import React, { useState } from "react";

interface Signal { type: string; signal: string; }
interface Company { name: string; domain: string; description: string; signals: Signal[]; }
interface Lead { name: string; role: string; email: string; }

interface Props {
  icp: string;
  onCompanySelect: (company: Company) => void;
  onLeadSelect: (lead: Lead) => void;
  loading: boolean;
  error: string | null;
  step: "companies" | "leads";
  companies: Company[];
  leads: Lead[];
}

export default function DiscoveryWizard({ 
  onCompanySelect, onLeadSelect, loading, error, step, companies, leads 
}: Props) {
  
  if (loading && companies.length === 0 && leads.length === 0) {
    return (
      <div className="wizard-loading glass">
        <div className="loader-container">
          <div className="loader-ring" />
          <div className="loader-dot" />
        </div>
        <p>Hunted through the web for the best matches...</p>
        <div className="loading-sub">Analysing signals and extracting leads</div>
        <style jsx>{`
          .wizard-loading { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 80px 20px; text-align: center; }
          .loader-container { position: relative; width: 60px; height: 60px; margin-bottom: 24px; }
          .loader-ring { width: 100%; height: 100%; border: 2px solid var(--accent-dim); border-top-color: var(--accent); border-radius: 50%; animation: spin 0.8s cubic-bezier(0.5, 0, 0.5, 1) infinite; }
          .loader-dot { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 6px; height: 6px; background: var(--accent); border-radius: 50%; animation: pulse 1.5s ease-in-out infinite; }
          @keyframes spin { to { transform: rotate(360deg); } }
          @keyframes pulse { 0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 1; } 50% { transform: translate(-50%, -50%) scale(1.5); opacity: 0.5; } }
          p { font-size: 16px; font-weight: 600; color: var(--text); margin-bottom: 8px; }
          .loading-sub { font-size: 12px; color: var(--text-muted); font-family: var(--font-mono); text-transform: uppercase; letter-spacing: 0.1em; }
        `}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-box glass">
        <span className="err-icon">⚠️</span>
        <div>
          <div className="err-title">Agent Pipeline Failed</div>
          <div className="err-msg">{error}</div>
        </div>
        <style jsx>{`
          .error-box { padding: 24px; background: rgba(255,78,0,0.05); border: 1px solid rgba(255,78,0,0.2); border-radius: var(--radius); color: var(--accent); display: flex; gap: 16px; align-items: center; }
          .err-icon { font-size: 24px; }
          .err-title { font-weight: 700; font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 4px; }
          .err-msg { font-size: 14px; opacity: 0.8; }
        `}</style>
      </div>
    );
  }

  return (
    <div className="wizard">
      <div className="flow-indicator glass">
        <div className={`flow-step ${step === 'companies' ? 'active' : 'done'}`}>1. Discovery</div>
        <div className="flow-line" />
        <div className={`flow-step ${step === 'leads' ? 'active' : ''}`}>2. Identification</div>
        <div className="flow-line" />
        <div className="flow-step">3. Outreach</div>
      </div>

      {step === "companies" && (
        <div className="step-content">
          <div className="step-header">
            <div className="step-label">INTELLIGENCE HARVEST</div>
            <h2>Discovered Target Companies</h2>
            <p>Based on your profile, we identified these high-fit accounts.</p>
          </div>
          <div className="company-grid">
            {companies.length > 0 ? companies.map((c, i) => (
              <div key={i} className="company-card glass" onClick={() => onCompanySelect(c)}>
                <div className="card-shine" />
                <div className="card-top">
                  <div className="company-info">
                    <h3>{c.name}</h3>
                    <div className="domain-pill">{c.domain}</div>
                  </div>
                  <div className="select-arrow">SELECT ACCOUNT</div>
                </div>
                <p className="desc">{c.description}</p>
                {c.signals && c.signals.length > 0 && (
                  <div className="signals-row">
                    {c.signals.map((s, si) => (
                      <div key={si} className="signal-pill">
                        <span className="s-type">{s.type}</span>
                        <span className="s-val">{s.signal}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )) : (
              <div className="no-results glass">No companies found. Try adjusting your ICP for better results.</div>
            )}
          </div>
        </div>
      )}

      {step === "leads" && (
        <div className="step-content">
          <div className="step-header">
            <div className="step-label">POINT OF CONTACT</div>
            <h2>Identify Decision Makers</h2>
            <p>Direct leads found with verified email addresses.</p>
          </div>
          <div className="lead-list">
            {leads.length > 0 ? (
              leads.map((l, i) => (
                <div key={i} className="lead-item glass" onClick={() => onLeadSelect(l)}>
                  <div className="lead-avatar">{l.name.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
                  <div className="lead-main">
                    <div className="lead-name">{l.name}</div>
                    <div className="lead-role">{l.role}</div>
                  </div>
                  <div className="lead-email">{l.email}</div>
                  <div className="select-btn">Select Lead</div>
                </div>
              ))
            ) : (
              <div className="no-results glass">
                <h3>No verified emails found</h3>
                <p>We couldn't find explicit email mentions for this company. Hunter.io or Serper search returned no matches.</p>
              </div>
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        .wizard { animation: slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        
        .flow-indicator { display: flex; align-items: center; gap: 16px; margin-bottom: 40px; padding: 12px 20px; border-radius: 100px; width: fit-content; }
        .flow-step { font-family: var(--font-mono); font-size: 10px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; }
        .flow-step.active { background: var(--grad-cosmic); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .flow-step.done { color: var(--text); }
        .flow-line { width: 24px; height: 1px; background: var(--border); }

        .step-header { margin-bottom: 32px; }
        .step-label { font-family: var(--font-mono); font-size: 10px; font-weight: 700; color: var(--accent-blue); letter-spacing: .2em; display: block; margin-bottom: 12px; }
        h2 { font-size: 32px; font-weight: 800; letter-spacing: -.03em; margin-bottom: 8px; }
        p { color: var(--text-dim); font-size: 16px; line-height: 1.6; max-width: 600px; }
        
        .company-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        .company-card { border-radius: var(--radius); padding: 24px; cursor: pointer; transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); position: relative; overflow: hidden; }
        .company-card:hover { border-color: var(--accent); transform: translateY(-4px); box-shadow: 0 12px 30px rgba(199,125,255,0.3); }
        .card-shine { position: absolute; top: 0; left: 0; right: 0; height: 1px; background: var(--grad-cosmic); opacity: 0; transition: opacity 0.3s; }
        .company-card:hover .card-shine { opacity: 0.6; }
        
        .card-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; }
        h3 { font-size: 20px; font-weight: 700; margin-bottom: 4px; color: var(--text); }
        .domain-pill { font-family: var(--font-mono); font-size: 11px; color: var(--accent-blue); background: rgba(76,201,240,0.1); padding: 2px 10px; border-radius: 100px; border: 1px solid rgba(76,201,240,0.2); }
        
        .select-arrow { font-family: var(--font-mono); font-size: 9px; font-weight: 700; color: var(--accent-blue); opacity: 0; transition: all 0.3s; transform: translateX(10px); }
        .company-card:hover .select-arrow { opacity: 1; transform: translateX(0); }
        .desc { font-size: 14px; line-height: 1.6; margin-bottom: 20px; color: var(--text-dim); }
        
        .signals-row { display: flex; flex-wrap: wrap; gap: 8px; }
        .signal-pill { background: rgba(255,255,255,0.02); border: 1px solid var(--border); border-radius: 6px; padding: 6px 10px; display: flex; align-items: center; gap: 8px; }
        .s-type { font-family: var(--font-mono); font-size: 9px; font-weight: 800; text-transform: uppercase; color: var(--accent-secondary); }
        .s-val { font-size: 12px; color: var(--text-dim); }

        .lead-list { display: flex; flex-direction: column; gap: 16px; }
        .lead-item { border-radius: var(--radius); padding: 20px 24px; display: flex; align-items: center; gap: 20px; cursor: pointer; transition: all 0.3s; }
        .lead-item:hover { border-color: var(--accent); background: rgba(199,125,255,0.02); transform: scale(1.005); }
        
        .lead-avatar { width: 44px; height: 44px; background: var(--bg-input); border: 1px solid var(--border); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; color: var(--accent-blue); text-transform: uppercase; flex-shrink: 0; box-shadow: 0 0 15px rgba(76,201,240,0.1); }
        .lead-main { flex: 1; }
        .lead-name { font-weight: 700; font-size: 18px; margin-bottom: 2px; }
        .lead-role { font-size: 11px; font-family: var(--font-mono); color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.1em; }
        .lead-email { font-family: var(--font-mono); font-size: 14px; color: var(--accent-secondary); margin-right: 20px; }
        
        .select-btn { font-size: 12px; font-weight: 700; color: var(--text-muted); padding: 8px 16px; border: 1px solid var(--border); border-radius: 6px; transition: all 0.3s; white-space: nowrap; }
        .lead-item:hover .select-btn { background: var(--grad-cosmic); color: white; border: none; box-shadow: 0 4px 15px rgba(199,125,255,0.4); }

        .no-results { padding: 60px 20px; text-align: center; color: var(--text-muted); border: 2px dashed var(--border); border-radius: var(--radius); }
        .no-results h3 { font-size: 18px; margin-bottom: 12px; color: var(--text-muted); }
        
        @media(max-width: 900px) { .company-grid { grid-template-columns: 1fr; } .lead-item { flex-direction: column; align-items: flex-start; } .lead-email { margin: 0; } }
      `}</style>
    </div>
  );
}
