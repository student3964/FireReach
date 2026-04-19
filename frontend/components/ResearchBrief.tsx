import React from "react";

interface Signal { type: string; signal: string; }
interface Props {
  company: string;
  signals: Signal[];
  researchSummary: string;
}

const SIGNAL_META: Record<string, { label: string; color: string }> = {
  S1: { label: "Hiring",         color: "#00d2ff" },
  S2: { label: "Funding",        color: "#7fff6e" },
  S3: { label: "Training",       color: "#ffd166" },
  S4: { label: "AI Adoption",    color: "#c77dff" },
  S5: { label: "Infrastructure", color: "#ff6b6b" },
  S6: { label: "Leadership",     color: "#06d6a0" },
  S7: { label: "Growth Signal",  color: "#ff9f1c" },
};

export default function ResearchBrief({ company, signals, researchSummary }: Props) {
  return (
    <div className="brief-container">
      <div className="brief-head">
        <span className="badge">CONFIDENTIAL</span>
        <h2>Account Intelligence: {company}</h2>
      </div>

      <div className="section">
        <div className="section-label">Verified Signals</div>
        <div className="signals-grid">
          {signals.map((s, i) => {
            const m = SIGNAL_META[s.type] || { label: s.type, color: "#8a9bb0" };
            return (
              <div key={i} className="signal-card glass" style={{borderColor: m.color}}>
                <div className="s-header" style={{color: m.color}}>{m.label}</div>
                <div className="s-body">{s.signal}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="section flex-grow">
        <div className="section-label">Agent Analysis</div>
        <div className="analysis-box">
          {researchSummary}
        </div>
      </div>

      <style jsx>{`
        .brief-container { height:100%; display:flex; flex-direction:column; padding-right:20px; }
        .brief-head { margin-bottom:32px; }
        .badge { font-family:var(--font-mono); font-size:9px; font-weight:800; color:var(--text-muted); border:1px solid var(--border); padding:3px 8px; border-radius:4px; letter-spacing:.15em; margin-bottom:12px; display:inline-block; }
        h2 { font-size:24px; font-weight:800; letter-spacing:-.02em; }
        
        .section { margin-bottom:28px; }
        .flex-grow { flex:1; }
        .section-label { font-family:var(--font-mono); font-size:10px; font-weight:700; color:var(--text-muted); text-transform:uppercase; letter-spacing:.1em; margin-bottom:16px; padding-left:4px; border-left:2px solid var(--accent-blue); }
        
        .signals-grid { display:grid; grid-template-columns: 1fr; gap:12px; }
        .signal-card { border-left:3px solid var(--border); padding:16px; border-radius:4px; transition: all 0.3s; }
        .signal-card.glass { background: rgba(255,255,255,0.01); backdrop-filter: blur(8px); }
        .signal-card:hover { border-left-color: var(--accent); background: rgba(255,255,255,0.02); transform: translateX(5px); }
        .s-header { font-family:var(--font-mono); font-size:10px; font-weight:800; text-transform:uppercase; margin-bottom:8px; }
        .s-body { font-size:13px; line-height:1.5; color:var(--text-dim); }
        
        .analysis-box { font-size:14px; line-height:1.75; color:var(--text); white-space:pre-wrap; }
      `}</style>
    </div>
  );
}
