import React from "react";
import { motion } from "framer-motion";

export default function DirectoryView({ users }) {
  return (
    <motion.div key="home" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <div className="glass" style={{ textAlign: "center", padding: "56px 24px", marginBottom: 28 }}>
        <motion.h1 initial={{ scale: 0.94 }} animate={{ scale: 1 }} className="gradient-text" style={{ fontSize: "clamp(2.2rem,5vw,3.6rem)", marginBottom: 12 }}>
          Software Engineering & Cybersecurity
        </motion.h1>
        <p style={{ color: "var(--muted)", maxWidth: 620, margin: "0 auto" }}>
          Selected portfolios, engineering projects, and hands-on security work.
        </p>
      </div>
      <h2 style={{ marginBottom: 12 }}>Featured Profiles</h2>
      <div className="grid">
        {users.map((u, i) => (
          <motion.a key={u.username} href={`#/u/${u.username}`} className="glass"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            whileHover={{ y: -6, borderColor: "#38bdf8" }}>
            <h3>{u.full_name}</h3>
            <p style={{ color: "var(--muted)", fontSize: "0.9rem", marginTop: 6 }}>{u.tagline}</p>
            <p style={{ color: "var(--accent)", fontSize: "0.82rem", marginTop: 12 }}>View Portfolio ?</p>
          </motion.a>
        ))}
        {users.length === 0 && <p style={{ color: "var(--muted)" }}>No profiles published yet.</p>}
      </div>
    </motion.div>
  );
}
