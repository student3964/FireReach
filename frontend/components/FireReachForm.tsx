import React, { useState } from "react";

interface FormData { company: string; icp: string; email: string; sender_name: string; sender_company: string; }
interface Props    { onSubmit: (data: FormData) => void; loading: boolean; initialData?: Partial<FormData>; }

export default function FireReachForm({ onSubmit, loading, initialData }: Props) {
  const [form, setForm] = React.useState<FormData>({
    company: "", icp: "", email: "", sender_name: "Alex", sender_company: "FireReach",
    ...initialData
  });

  React.useEffect(() => {
    if (initialData) {
      setForm(p => ({ ...p, ...initialData }));
    }
  }, [initialData]);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const onSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.company && form.icp && form.email) onSubmit(form);
  };

  return (
    <div className="card">
      <div className="card-header">
        <div className="tag">INPUT</div>
        <h2>Target Parameters</h2>
      </div>

      <form onSubmit={onSubmitForm}>
        <div className="field">
          <label><span className="ltag">ICP</span>Your Product / Service</label>
          <textarea name="icp" value={form.icp} onChange={onChange}
            placeholder="e.g. We sell high-end cybersecurity training to Series B startups."
            rows={3} required />
        </div>

        <div className="field">
          <label><span className="ltag">TGT</span>Target Company</label>
          <input type="text" name="company" value={form.company} onChange={onChange}
            placeholder="e.g. Notion" required />
        </div>

        <div className="field">
          <label><span className="ltag">DST</span>Recipient Email</label>
          <input type="email" name="email" value={form.email} onChange={onChange}
            placeholder="e.g. founder@notion.so" required />
        </div>

        <div className="divider" />

        <div className="field">
          <label><span className="ltag">SND</span>Your Name</label>
          <input type="text" name="sender_name" value={form.sender_name} onChange={onChange}
            placeholder="e.g. Alex" required />
        </div>

        <div className="field">
          <label><span className="ltag">ORG</span>Your Company</label>
          <input type="text" name="sender_company" value={form.sender_company} onChange={onChange}
            placeholder="e.g. AcmeSec" required />
        </div>

        <button type="submit" disabled={loading} className="btn">
          {loading
            ? <><span className="spinner" />Running Agent Pipeline...</>
            : <><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>Generate Outreach</>}
        </button>
      </form>

      <style jsx>{`
        .card { background:var(--bg-card); border:1px solid var(--border); border-radius:var(--radius); padding:28px; position:sticky; top:24px; }
        .card-header { margin-bottom:24px; }
        .tag { font-family:var(--font-mono); font-size:10px; font-weight:600; color:var(--accent); letter-spacing:.15em; padding:2px 8px; border:1px solid var(--accent); display:inline-block; border-radius:3px; margin-bottom:6px; }
        h2 { font-size:18px; font-weight:700; }
        .field { margin-bottom:20px; }
        .divider { border:none; border-top:1px solid var(--border); margin:4px 0 20px; }
        label { display:flex; align-items:center; gap:8px; font-size:12px; font-weight:600; color:var(--text-dim); margin-bottom:8px; letter-spacing:.05em; text-transform:uppercase; }
        .ltag { font-family:var(--font-mono); font-size:10px; background:var(--bg-input); color:var(--text-muted); padding:1px 5px; border-radius:3px; border:1px solid var(--border); }
        input, textarea { width:100%; background:var(--bg-input); border:1px solid var(--border); border-radius:var(--radius); color:var(--text); font-family:var(--font-display); font-size:14px; padding:12px 14px; outline:none; resize:vertical; transition:border-color .2s,box-shadow .2s; }
        input::placeholder, textarea::placeholder { color:var(--text-muted); font-size:13px; }
        input:focus, textarea:focus { border-color:var(--accent); box-shadow:0 0 0 3px var(--accent-dim); }
        .btn { width:100%; background:var(--accent); border:none; border-radius:var(--radius); color:#fff; cursor:pointer; font-family:var(--font-display); font-size:14px; font-weight:700; letter-spacing:.04em; padding:14px 20px; display:flex; align-items:center; justify-content:center; gap:8px; transition:background .2s,transform .1s,opacity .2s; margin-top:4px; }
        .btn:hover:not(:disabled) { background:#e64500; transform:translateY(-1px); }
        .btn:disabled { opacity:.7; cursor:not-allowed; }
        .spinner { width:14px; height:14px; border:2px solid rgba(255,255,255,.3); border-top-color:#fff; border-radius:50%; animation:spin .7s linear infinite; display:inline-block; }
        @keyframes spin { to { transform:rotate(360deg); } }
      `}</style>
    </div>
  );
}
