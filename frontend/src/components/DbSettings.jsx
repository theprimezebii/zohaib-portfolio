import React, { useState, useEffect } from "react";
import { Database, Save, Square } from "lucide-react";

export default function DbSettings({ token, request, cancel }) {
  const [uri, setUri] = useState("");
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    const load = (attempt = 0) => {
      request("/admin/db-config", { headers: { Authorization: `Bearer ${token}` } })
        .then((res) => {
          if (!cancelled) setStatus(res);
        })
        .catch(() => {
          if (!cancelled && attempt < 2) {
            setTimeout(() => load(attempt + 1), 600);
          }
        });
    };
    load();
    return () => { cancelled = true; };
  }, [token]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!uri.trim().startsWith("mongodb")) {
      setErr("Enter a valid MongoDB URI starting with mongodb:// or mongodb+srv://");
      return;
    }
    setLoading(true); setErr(""); setMsg("");
    try {
      const res = await request("/admin/db-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ mongo_uri: uri.trim() })
      });
      setMsg(res.message || "Database connected and saved!");
      setUri("");
      const updated = await request("/admin/db-config", { headers: { Authorization: `Bearer ${token}` } });
      setStatus(updated);
    } catch (e) {
      setErr(e.name === "AbortError" ? "Connection test cancelled or timed out." : e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="glass" onSubmit={handleSave}>
      <h3 style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
        <Database size={18} color="#38bdf8" /> Database Settings (MongoDB Atlas)
      </h3>
      <p style={{ color: "var(--muted)", fontSize: "0.86rem", marginBottom: 12 }}>
        Current status: {status?.configured ? `Connected (${status.masked_uri})` : "Not configured yet"}
      </p>
      {err && <div className="error-box">{err}</div>}
      {msg && <div className="ok-box">{msg}</div>}
      <label>New MongoDB Connection String</label>
      <input
        className="input"
        type="password"
        placeholder="mongodb+srv://user:pass@cluster.mongodb.net/"
        value={uri}
        onChange={e => setUri(e.target.value)}
      />
      <div style={{ display: "flex", gap: 10 }}>
        <button className="btn btn-primary" type="submit" disabled={loading}>
          <Save size={15} /> {loading ? "Testing..." : "Test & Save Database"}
        </button>
        {loading && (
          <button className="btn btn-danger" type="button" onClick={cancel}>
            <Square size={14} /> Stop
          </button>
        )}
      </div>
    </form>
  );
}
