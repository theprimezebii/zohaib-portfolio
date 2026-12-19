import React, { useState, useEffect } from "react";
import { Mail, Trash2, RefreshCw } from "lucide-react";

export default function AdminMessages({ token, request }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const load = async () => {
    setLoading(true); setErr("");
    try {
      const data = await request("/admin/messages", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(Array.isArray(data) ? data : []);
    } catch (e) {
      if (e.name !== "AbortError") setErr(e.message);
    } finally { setLoading(false); }
  };

  useEffect(() => { if (token) load(); }, [token]);

  const remove = async (id) => {
    try {
      await request(`/admin/messages/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessages(prev => prev.filter(m => m.id !== id));
    } catch (e) {
      setErr(e.message);
    }
  };

  return (
    <div className="glass">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
        <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Mail size={18} color="#38bdf8" /> Contact Messages Inbox ({messages.length})
        </h3>
        <button className="btn btn-sm" type="button" onClick={load} disabled={loading}>
          <RefreshCw size={14} /> {loading ? "Loading..." : "Refresh"}
        </button>
      </div>
      {err && <div className="error-box">{err}</div>}
      {messages.length === 0 ? (
        <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>No contact messages yet.</p>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {messages.map(m => (
            <div key={m.id} className="msg-card">
              <div className="msg-header">
                <div>
                  <strong>{m.name}</strong> <span style={{ color: "var(--muted)", fontSize: "0.85rem" }}>({m.email})</span>
                  <div style={{ marginTop: 4 }}><span className="chip">{m.reason}</span></div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ color: "var(--muted)", fontSize: "0.78rem" }}>{new Date(m.created_at).toLocaleString()}</span>
                  <button className="btn btn-danger btn-sm" type="button" onClick={() => remove(m.id)}><Trash2 size={14} /></button>
                </div>
              </div>
              <p style={{ color: "#e2e8f0", fontSize: "0.92rem", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{m.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
