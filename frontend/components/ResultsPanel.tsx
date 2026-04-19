import React, { useState } from "react";

interface Signal { type: string; signal: string; }
interface ResultsData {
  signals:          Signal[];
  research_summary: string;
  generated_email:  string;
  email_subject?:   string;
  email_status:     string;
  email_message?:   string;
}
interface Props { data: ResultsData | null; loading: boolean; error: string | null; }

const SIGNAL_META: Record<string, { label: string; color: string }> = {
  S1: { label: "Hiring",         color: "#00d2ff" },
  S2: { label: "Funding",        color: "#7fff6e" },
  S3: { label: "Training",       color: "#ffd166" },
  S4: { label: "AI Adoption",    color: "#c77dff" },
  S5: { label: "Infrastructure", color: "#ff6b6b" },
  S6: { label: "Leadership",     color: "#06d6a0" },
  S7: { label: "Product Launch", color: "#ff9f1c" },
};

function Badge({ type }: { type: string }) {
  const m = SIGNAL_META[type] || { label: type, color: "#8a9bb0" };
  return (
    <span style={{ fontFamily:"var(--font-mono)", fontSize:"10px", fontWeight:600, color:m.color,
      border:`1px solid ${m.color}`, padding:"2px 7px", borderRadius:"3px", whiteSpace:"nowrap" }}>
      {m.label}
    </span>
  );
}

function Section({ label, step, children }: { label: string; step: string; children: React.ReactNode }) {
  return (
    <div className="sec">
      <div className="sec-head">
        <span className="snum">{step}</span>
        <span className="slabel">{label}</span>
      </div>
      <div className="sec-body">{children}</div>
      <style jsx>{`
        .sec { background:var(--bg-card); border:1px solid var(--border); border-radius:var(--radius); overflow:hidden; margin-bottom:16px; animation:fadeUp .4s ease both; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        .sec-head { display:flex; align-items:center; gap:10px; padding:12px 18px; border-bottom:1px solid var(--border); background:rgba(255,78,0,.04); }
        .snum { font-family:var(--font-mono); font-size:10px; font-weight:600; color:var(--accent); background:var(--accent-dim); border:1px solid var(--accent); padding:2px 7px; border-radius:3px; }
        .slabel { font-size:12px; font-weight:700; letter-spacing:.12em; text-transform:uppercase; color:var(--text-dim); }
        .sec-body { padding:18px; }
      `}</style>
    </div>
  );
}

export default function ResultsPanel({ data, loading, error }: Props) {
  const [copied, setCopied] = useState(false);
  const copy = () => { if (data?.generated_email) { navigator.clipboard.writeText(data.generated_email); setCopied(true); setTimeout(()=>setCopied(false), 2000); } };

  if (loading) return (
    <div className="loading">
      {["Harvesting Signals","Verifying Data","Analysing Account","Writing Email","Sending"].map((s,i)=>(
        <div key={s} className="lstep" style={{ animationDelay:`${i*.4}s` }}>
          <span className="ldot" />{s}
        </div>
      ))}
      <style jsx>{`
        .loading { background:var(--bg-card); border:1px solid var(--border); border-radius:var(--radius); padding:40px 28px; }
        .lstep { display:flex; align-items:center; gap:14px; padding:14px 0; border-bottom:1px solid var(--border); font-size:13px; font-weight:600; color:var(--text-muted); animation:stepIn .5s ease both; }
        .lstep:last-child { border-bottom:none; }
        @keyframes stepIn { from{opacity:0;transform:translateX(-8px);color:var(--text-muted)} to{opacity:1;transform:translateX(0);color:var(--accent)} }
        .ldot { width:8px; height:8px; border-radius:50%; background:var(--accent); animation:dp 1s ease-in-out infinite alternate; flex-shrink:0; }
        @keyframes dp { from{opacity:.3;transform:scale(.8)} to{opacity:1;transform:scale(1.2)} }
      `}</style>
    </div>
  );

  if (error) return (
    <div className="err">
      <span style={{fontSize:"20px",color:"#ff6b6b"}}>⚠</span>
      <div>
        <div style={{fontSize:"14px",fontWeight:700,color:"#ff6b6b",marginBottom:"6px"}}>Agent Pipeline Failed</div>
        <div style={{fontSize:"13px",color:"var(--text-dim)",fontFamily:"var(--font-mono)",lineHeight:1.6}}>{error}</div>
      </div>
      <style jsx>{`.err{background:rgba(255,107,107,.07);border:1px solid rgba(255,107,107,.3);border-radius:var(--radius);padding:24px 20px;display:flex;gap:16px;align-items:flex-start;}`}</style>
    </div>
  );

  if (!data) return (
    <div className="empty">
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.3"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>
      <div style={{fontSize:"16px",fontWeight:700,color:"var(--text-dim)",margin:"16px 0 8px"}}>Awaiting Mission Parameters</div>
      <div style={{fontSize:"13px",color:"var(--text-muted)",maxWidth:"280px",lineHeight:1.6}}>Fill in your ICP, target company and email, then fire the agent.</div>
      <style jsx>{`.empty{background:var(--bg-card);border:1px dashed var(--border);border-radius:var(--radius);padding:60px 28px;text-align:center;display:flex;flex-direction:column;align-items:center;}`}</style>
    </div>
  );

  const sc = data.email_status==="sent"?"#7fff6e":data.email_status==="skipped"?"#ffd166":"#ff6b6b";

  return (
    <div>
      <Section label="Signals Detected" step="01">
        {data.signals.map((s,i)=>(
          <div key={i} className="srow">
            <Badge type={s.type} />
            <span className="stext">{s.signal}</span>
          </div>
        ))}
      </Section>

      <Section label="Account Research Summary" step="02">
        <p className="rtext">{data.research_summary}</p>
      </Section>

      <Section label="Generated Email" step="03">
        {data.email_subject && (
          <div className="subj-row">
            <span className="subj-l">Subject:</span>
            <span className="subj-v">{data.email_subject}</span>
          </div>
        )}
        <pre className="ebody">{data.generated_email}</pre>
        <button className="copybtn" onClick={copy}>{copied ? "✓ Copied" : "Copy Email"}</button>
      </Section>

      <Section label="Delivery Status" step="04">
        <div className="strow">
          <span style={{width:"10px",height:"10px",borderRadius:"50%",background:sc,display:"inline-block",boxShadow:`0 0 8px ${sc}`}} />
          <span style={{fontFamily:"var(--font-mono)",fontSize:"13px",fontWeight:700,letterSpacing:".1em",color:sc}}>{data.email_status.toUpperCase()}</span>
          {data.email_message && <span style={{fontSize:"12px",color:"var(--text-muted)",fontFamily:"var(--font-mono)"}}>{data.email_message}</span>}
        </div>
      </Section>

      <style jsx>{`
        .srow { display:flex; align-items:flex-start; gap:12px; padding:10px 12px; background:var(--bg-input); border-radius:6px; border:1px solid var(--border); margin-bottom:10px; }
        .stext { font-size:13px; color:var(--text-dim); line-height:1.5; flex:1; }
        .rtext { font-size:14px; color:var(--text); line-height:1.75; white-space:pre-wrap; }
        .subj-row { display:flex; gap:8px; align-items:center; margin-bottom:14px; padding-bottom:14px; border-bottom:1px solid var(--border); }
        .subj-l { font-family:var(--font-mono); font-size:11px; color:var(--text-muted); }
        .subj-v { font-size:14px; font-weight:600; color:var(--text); }
        .ebody { font-family:var(--font-mono); font-size:13px; color:var(--text); line-height:1.8; white-space:pre-wrap; background:var(--bg-input); border:1px solid var(--border); border-radius:6px; padding:16px; margin-bottom:14px; }
        .copybtn { background:transparent; border:1px solid var(--border); border-radius:5px; color:var(--text-dim); cursor:pointer; font-family:var(--font-mono); font-size:12px; padding:7px 14px; transition:all .2s; }
        .copybtn:hover { border-color:var(--accent); color:var(--accent); }
        .strow { display:flex; align-items:center; gap:10px; }
      `}</style>
    </div>
  );
}
