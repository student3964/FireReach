import React from "react";

interface Props {
  subject: string;
  body: string;
  onSubjectChange: (val: string) => void;
  onBodyChange: (val: string) => void;
  onSend: () => void;
  loading: boolean;
}

export default function OutreachEditor({ 
  subject, body, onSubjectChange, onBodyChange, onSend, loading 
}: Props) {
  return (
    <div className="editor-container glass">
      <div className="editor-header">
        <div className="dot-group">
          <span className="dot red" />
          <span className="dot yellow" />
          <span className="dot green" />
        </div>
        <div className="editor-title">Message Composer</div>
      </div>

      <div className="input-group">
        <div className="label">Subject</div>
        <input 
          type="text" 
          value={subject} 
          onChange={(e) => onSubjectChange(e.target.value)} 
          placeholder="Enter subject line..."
        />
      </div>

      <div className="input-group flex-grow">
        <div className="label">Body</div>
        <textarea 
          value={body} 
          onChange={(e) => onBodyChange(e.target.value)} 
          placeholder="Write your email here..."
        />
      </div>

      <div className="footer">
        <div className="status-indicator">
          <span className="pulse" /> Draft ready for review
        </div>
        <button className="send-btn" onClick={onSend} disabled={loading}>
          {loading ? "Sending..." : "Approve & Send Final Email →"}
        </button>
      </div>

      <style jsx>{`
        .editor-container { background:var(--bg-card); border:1px solid var(--border); border-radius:var(--radius); height:100%; display:flex; flex-direction:column; overflow:hidden; box-shadow: 0 10px 40px rgba(0,0,0,0.1); }
        .editor-header { background:rgba(255,255,255,0.02); padding:12px 18px; border-bottom:1px solid var(--border); display:flex; align-items:center; gap:16px; flex-shrink:0; }
        .dot-group { display:flex; gap:6px; }
        .dot { width:10px; height:10px; border-radius:50%; }
        .red { background:#ff7aa2; } .yellow { background:#c77dff; } .green { background:#4cc9f0; }
        .editor-title { font-family:var(--font-mono); font-size:11px; font-weight:700; color:var(--text-muted); text-transform:uppercase; letter-spacing:.1em; }
        
        .input-group { padding:14px 20px; border-bottom:1px solid var(--border); flex-shrink:0; }
        .flex-grow { flex:1; display:flex; flex-direction:column; border-bottom:none; overflow:hidden; }
        .label { font-family:var(--font-mono); font-size:10px; font-weight:700; color:var(--accent-blue); text-transform:uppercase; margin-bottom:6px; display:inline-block; }
        
        input { width:100%; background:transparent; border:none; color:var(--text); font-size:15px; font-weight:600; outline:none; }
        textarea { width:100%; flex:1; background:transparent; border:none; color:var(--text); font-family:var(--font-mono); font-size:13px; line-height:1.7; outline:none; resize:none; overflow-y:auto; padding:0 0 20px 0; }
        
        .footer { padding:16px 20px; background:rgba(0,0,0,0.05); display:flex; align-items:center; justify-content:space-between; border-top:1px solid var(--border); flex-shrink:0; }
        .status-indicator { font-size:12px; color:var(--text-muted); display:flex; align-items:center; gap:8px; }
        .pulse { width:6px; height:6px; background:var(--accent-blue); border-radius:50%; animation: p 1s infinite alternate; box-shadow: 0 0 8px var(--accent-blue); }
        @keyframes p { from {opacity:0.3} to {opacity:1} }
        
        .send-btn { background:var(--grad-cosmic); color:white; border:none; padding:10px 20px; border-radius:10px; font-weight:700; font-size:13px; cursor:pointer; transition: all 0.3s; box-shadow: 0 4px 15px rgba(199,125,255,0.3); }
        .send-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 6px 25px rgba(199,125,255,0.5); filter: brightness(1.1); }
        .send-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
      `}</style>
    </div>
  );
}
