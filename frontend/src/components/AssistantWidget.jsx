import React, { useState, useEffect, useRef } from "react";
import { Bot, Send, ChevronDown } from "lucide-react";

const QUICK_PROMPTS = ["Skills", "Projects", "Experience", "Certifications", "Education", "Contact"];

function renderFormattedText(text) {
  const lines = String(text || "").split("\n").filter((l) => l.trim().length > 0);
  return lines.map((line, i) => {
    const trimmed = line.trim();
    const isBullet = /^[\u2022\-\*]\s+/.test(trimmed);
    const clean = (isBullet ? trimmed.replace(/^[\u2022\-\*]\s+/, "") : trimmed)
      .replace(/\*\*(.*?)\*\*/g, "$1");
    return (
      <div key={i} style={{ display: "flex", gap: 7, marginTop: i === 0 ? 0 : isBullet ? 6 : 3, alignItems: "flex-start", lineHeight: 1.48 }}>
        {isBullet && <span style={{ color: "#94a3b8", flexShrink: 0 }}>{"\u2022"}</span>}
        <span style={{ flex: 1 }}>
          {typeof linkifySections === "function" ? linkifySections(clean) : clean}
        </span>
      </div>
    );
  });
}


function renderRichMessage(text, onNavigate) {
  const clean = String(text || "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/^\s*[\*-]\s+/gm, "\u2022 ");

  const tokenRegex = /(theprimezebii@gmail\.com|\bcontact form\b|\bcontact section\b|\bprojects section\b|\bskills section\b|\bexperience section\b|\bcertifications section\b|\beducation section\b|\bSkills\b|\bProjects\b|\bExperience\b|\bCertifications\b|\bEducation\b)/gi;

  return clean.split("\n").map((line, li) => {
    const parts = line.split(tokenRegex);
    return (
      <div key={li} style={{ marginBottom: line.trim() === "" ? 6 : 2, lineHeight: 1.5 }}>
        {parts.map((part, pi) => {
          const low = part.toLowerCase();
          if (low === "theprimezebii@gmail.com") {
            return (
              <a
                key={pi}
                href="mailto:theprimezebii@gmail.com"
                style={{ color: "inherit", textDecoration: "none", borderBottom: "1px solid rgba(226,232,240,0.45)", fontWeight: 500 }}
              >
                {part}
              </a>
            );
          }
          let target = null;
          if (low.includes("contact")) target = "#contact";
          else if (low.startsWith("projects")) target = "#projects";
          else if (low.startsWith("skills")) target = "#skills";
          else if (low.startsWith("experience")) target = "#experience";
          else if (low.startsWith("certifications")) target = "#certifications";
          else if (low.startsWith("education")) target = "#education";

          if (target) {
            return (
              <a
                key={pi}
                href={target}
                onClick={(e) => {
                  e.preventDefault();
                  const el = document.querySelector(target);
                  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                  if (typeof onNavigate === "function") onNavigate(target);
                }}
                style={{ color: "inherit", textDecoration: "none", borderBottom: "1px solid rgba(226,232,240,0.45)", fontWeight: 600, cursor: "pointer" }}
              >
                {part}
              </a>
            );
          }
          return <React.Fragment key={pi}>{part}</React.Fragment>;
        })}
      </div>
    );
  });
}



function linkifySections(str) {
  const regex = /(theprimezebii@gmail\.com|\bContact form\b|\bcontact form\b|\bcontact page\b|\bSkills\b|\bProjects\b|\bExperience\b|\bCertifications\b|\bEducation\b)/g;
  return String(str || "").split(regex).map((part, idx) => {
    const low = part.toLowerCase();
    if (low === "theprimezebii@gmail.com") {
      return (
        <a
          key={idx}
          href="mailto:theprimezebii@gmail.com"
          style={{ color: "inherit", textDecoration: "none", borderBottom: "1px solid rgba(226,232,240,0.55)", fontWeight: 500 }}
        >
          {part}
        </a>
      );
    }
    let target = null;
    if (low.includes("contact")) target = "#contact";
    else if (low === "skills") target = "#skills";
    else if (low === "projects") target = "#projects";
    else if (low === "experience") target = "#experience";
    else if (low === "certifications") target = "#certifications";
    else if (low === "education") target = "#education";
    if (target) {
      return (
        <a
          key={idx}
          href={target}
          onClick={(e) => {
            e.preventDefault();
            const el = document.querySelector(target);
            if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
          style={{ color: "inherit", textDecoration: "none", borderBottom: "1px solid rgba(226,232,240,0.55)", fontWeight: 600, cursor: "pointer" }}
        >
          {part}
        </a>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function AssistantWidget({
  assistantName = "ZOLF",
  greeting = "Hey! Ask me about skills, projects, experience, certifications, or how to get in touch.",
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([{ role: "assistant", text: greeting }]);
  const endRef = useRef(null);

  useEffect(() => {
    setMessages((prev) => (prev.length === 1 && prev[0].role === "assistant" ? [{ role: "assistant", text: greeting }] : prev));
  }, [greeting]);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  const sendMessage = async (text) => {
    const q = (text ?? input).trim();
    if (!q || loading) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setLoading(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, message: q }),
      });
      const data = await res.json();
      const reply = data?.reply || data?.answer || data?.response || data?.message || "Sorry, I couldn't find an answer for that.";
      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", text: "Unable to reach the assistant right now. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-zolf-widget="true" style={{ position: "fixed", bottom: 22, right: 22, zIndex: 9999, fontFamily: "inherit", colorScheme: "dark" }}>
      {open ? (
        <div data-zolf-panel="true" className="card" style={{ width: 380, maxWidth: "92vw", height: 520, maxHeight: "82vh", display: "flex", flexDirection: "column", padding: 0, background: "var(--card, #0f172a)", border: "1px solid var(--border, rgba(148,163,184,0.22))", borderRadius: 16, boxShadow: "0 20px 50px rgba(0,0,0,0.5)", overflow: "hidden", color: "var(--text, #e2e8f0)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "13px 16px", background: "rgba(15,23,42,0.92)", borderBottom: "1px solid var(--border, rgba(148,163,184,0.18))" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, rgba(99,102,241,0.28), rgba(14,165,233,0.28))", border: "1px solid rgba(99,102,241,0.45)", display: "grid", placeItems: "center", color: "#e0e7ff" }}>
                <Bot size={19} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14.5, color: "#f8fafc" }}>{assistantName}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: "var(--muted, #94a3b8)" }}>
                  
                  Portfolio Assistant
                </div>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Minimize assistant" style={{ padding: 6, borderRadius: 8, background: "transparent", border: "1px solid var(--border, rgba(148,163,184,0.2))", color: "var(--muted, #cbd5e1)", display: "grid", placeItems: "center", cursor: "pointer" }}>
              <ChevronDown size={16} />
            </button>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
            {messages.map((m, idx) => (
              <div key={idx} style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: m.role === "user" ? "82%" : "94%", padding: m.role === "user" ? "9px 13px" : "11px 13px", borderRadius: m.role === "user" ? "14px 14px 4px 14px" : "14px 14px 14px 4px", background: m.role === "user" ? "var(--primary, #6366f1)" : "rgba(30,41,59,0.72)", color: m.role === "user" ? "#ffffff" : "#e2e8f0", fontSize: 13.2, border: m.role === "user" ? "none" : "1px solid rgba(148,163,184,0.16)" }}>
                {m.role === "assistant" ? renderFormattedText(m.text) : m.text}
              </div>
            ))}
            {loading && (
              <div style={{ alignSelf: "flex-start", padding: "9px 13px", borderRadius: "14px 14px 14px 4px", background: "rgba(30,41,59,0.72)", color: "var(--muted, #94a3b8)", fontSize: 13, border: "1px solid rgba(148,163,184,0.16)" }}>Thinking...</div>
            )}
            <div ref={endRef} />
          </div>
          <div style={{ display: "flex", gap: 6, padding: "8px 12px", overflowX: "auto", borderTop: "1px solid rgba(148,163,184,0.14)", scrollbarWidth: "none" }}>
            {QUICK_PROMPTS.map((q) => (
              <button key={q} type="button" onClick={() => sendMessage(q)} style={{ whiteSpace: "nowrap", padding: "5px 11px", borderRadius: 999, fontSize: 12, background: "rgba(99,102,241,0.14)", color: "#e2e8f0", border: "1px solid rgba(99,102,241,0.3)", cursor: "pointer", fontWeight: 500 }}>{q}</button>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} style={{ display: "flex", gap: 8, padding: "10px 12px", background: "rgba(15,23,42,0.92)", borderTop: "1px solid rgba(148,163,184,0.16)" }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={`Ask ${assistantName}...`} style={{ flex: 1, background: "rgba(148,163,184,0.08)", border: "1px solid rgba(148,163,184,0.22)", borderRadius: 10, padding: "9px 12px", color: "#f8fafc", fontSize: 13.5, outline: "none" }} />
            <button type="submit" disabled={loading} aria-label="Send message" style={{ background: "var(--primary, #6366f1)", color: "#ffffff", border: "none", borderRadius: 10, padding: "0 13px", cursor: "pointer", display: "grid", placeItems: "center" }}>
              <Send size={16} />
            </button>
          </form>
        </div>
      ) : (
        <button type="button" data-zolf-toggle="true" onClick={() => setOpen(true)} aria-label={`Open ${assistantName}`} style={{ display: "flex", alignItems: "center", gap: 9, padding: "11px 16px", borderRadius: 999, background: "var(--card, #0f172a)", color: "#f8fafc", border: "1px solid rgba(148,163,184,0.28)", boxShadow: "0 12px 30px rgba(0,0,0,0.45)", cursor: "pointer", fontWeight: 600, fontSize: 13.5 }}>
          <span style={{ width: 26, height: 26, borderRadius: 8, background: "linear-gradient(135deg, rgba(99,102,241,0.32), rgba(14,165,233,0.32))", display: "grid", placeItems: "center", color: "#e0e7ff" }}>
            <Bot size={16} />
          </span>
          {assistantName}
        </button>
      )}
    </div>
  );
}
