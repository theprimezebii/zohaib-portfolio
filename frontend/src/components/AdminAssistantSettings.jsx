import React, { useEffect, useState } from "react";

const INPUT_STYLE = {
  width: "100%",
  padding: "9px 12px",
  borderRadius: 8,
  background: "rgba(15, 23, 42, 0.85)",
  border: "1px solid rgba(148, 163, 184, 0.25)",
  color: "#f8fafc",
  fontSize: 13.5,
  outline: "none",
  boxSizing: "border-box",
};

const LABEL_STYLE = {
  display: "block",
  fontSize: 13,
  fontWeight: 500,
  color: "#cbd5e1",
  marginBottom: 5,
};

const BTN_PRIMARY = {
  padding: "8px 16px",
  borderRadius: 8,
  background: "var(--primary, #6366f1)",
  color: "#ffffff",
  border: "none",
  fontSize: 13.5,
  fontWeight: 600,
  cursor: "pointer",
};

const BTN_SECONDARY = {
  padding: "8px 13px",
  borderRadius: 8,
  background: "rgba(30, 41, 59, 0.9)",
  color: "#e2e8f0",
  border: "1px solid rgba(148, 163, 184, 0.25)",
  fontSize: 13,
  fontWeight: 500,
  cursor: "pointer",
};

const BTN_DANGER = {
  padding: "8px 13px",
  borderRadius: 8,
  background: "rgba(239, 68, 68, 0.14)",
  color: "#fca5a5",
  border: "1px solid rgba(239, 68, 68, 0.35)",
  fontSize: 13,
  fontWeight: 500,
  cursor: "pointer",
};

export default function AdminAssistantSettings() {
  const [name, setName] = useState("ZOLF");
  const [greeting, setGreeting] = useState("Hey! Ask me about skills, projects, experience, certifications, or how to get in touch.");
  const [groqKey, setGroqKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [meta, setMeta] = useState({ has_groq_key: false, groq_key_source: "none", groq_key_masked: "" });
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  const authHeaders = () => {
    const token = localStorage.getItem("pf_token") || localStorage.getItem("pf_user") || localStorage.getItem("token") || "";
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const loadConfig = async () => {
    setStatus("");
    try {
      const res = await fetch("/api/admin/assistant-config", {
        headers: authHeaders(),
        credentials: "include",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setName(data.assistant_name || "ZOLF");
      setGreeting(data.greeting || "");
      setMeta({
        has_groq_key: !!data.has_groq_key,
        groq_key_source: data.groq_key_source || "none",
        groq_key_masked: data.groq_key_masked || "",
      });
    } catch (e) {
      setStatus(`Failed to load settings: ${e.message}`);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const handleSave = async (e, clearKey = false) => {
    if (e) e.preventDefault();
    setSaving(true);
    setStatus("");
    try {
      const body = { assistant_name: name.trim(), greeting: greeting.trim() };
      if (clearKey) {
        body.groq_api_key = "";
        body.clear_groq_key = true;
      } else if (groqKey.trim()) {
        body.groq_api_key = groqKey.trim();
      }
      const res = await fetch("/api/admin/assistant-config", {
        method: "PUT",
        headers: authHeaders(),
        credentials: "include",
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setGroqKey("");
      setMeta({
        has_groq_key: !!data.has_groq_key,
        groq_key_source: data.groq_key_source || "none",
        groq_key_masked: data.groq_key_masked || "",
      });
      setStatus(clearKey ? "Groq key cleared from DB." : "Assistant settings saved!");
    } catch (err) {
      setStatus(`Save failed: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="card"
      style={{
        padding: 20,
        marginBottom: 20,
        background: "var(--card, #0f172a)",
        border: "1px solid var(--border, rgba(148,163,184,0.22))",
        borderRadius: 12,
        color: "#e2e8f0",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#f8fafc" }}>
          Portfolio Assistant Settings
        </h3>
        <button type="button" onClick={loadConfig} style={BTN_SECONDARY}>
          Refresh
        </button>
      </div>

      <form onSubmit={handleSave} style={{ display: "grid", gap: 14 }}>
        <div>
          <label style={LABEL_STYLE}>Assistant Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={40}
            required
            style={INPUT_STYLE}
          />
        </div>

        <div>
          <label style={LABEL_STYLE}>Welcome Greeting</label>
          <input
            value={greeting}
            onChange={(e) => setGreeting(e.target.value)}
            maxLength={240}
            required
            style={INPUT_STYLE}
          />
        </div>

        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
            <label style={{ ...LABEL_STYLE, marginBottom: 0 }}>
              Groq API Key (openai/gpt-oss-120b)
            </label>
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                padding: "2px 8px",
                borderRadius: 999,
                background: meta.has_groq_key ? "rgba(34,197,94,0.14)" : "rgba(148,163,184,0.14)",
                color: meta.has_groq_key ? "#4ade80" : "#94a3b8",
                border: `1px solid ${meta.has_groq_key ? "rgba(34,197,94,0.35)" : "rgba(148,163,184,0.25)"}`,
              }}
            >
              {meta.has_groq_key
                ? `Active (${meta.groq_key_source}): ${meta.groq_key_masked}`
                : "Not configured (DB fallback)"}
            </span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              type={showKey ? "text" : "password"}
              value={groqKey}
              onChange={(e) => setGroqKey(e.target.value)}
              placeholder="Paste gsk_... to save or override .env"
              autoComplete="off"
              style={{ ...INPUT_STYLE, flex: 1 }}
            />
            <button type="button" onClick={() => setShowKey((s) => !s)} style={BTN_SECONDARY}>
              {showKey ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", paddingTop: 4 }}>
          <button type="submit" disabled={saving} style={BTN_PRIMARY}>
            {saving ? "Saving..." : "Save Assistant Settings"}
          </button>
          {meta.groq_key_source === "admin" && (
            <button type="button" disabled={saving} onClick={(e) => handleSave(e, true)} style={BTN_DANGER}>
              Clear DB Key
            </button>
          )}
          {status && (
            <span style={{ fontSize: 13, color: status.includes("failed") ? "#fca5a5" : "#4ade80" }}>
              {status}
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
