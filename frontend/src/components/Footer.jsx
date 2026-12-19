import React from "react";
import { Github, Linkedin, Mail, MapPin, FileText, ArrowRight } from "lucide-react";

export default function Footer({ profile }) {
  const name = profile?.full_name || "Zohaib Madni";
  const github = profile?.github || "https://github.com/theprimezebii";
  const linkedin = profile?.linkedin || "";
  const email = profile?.email || "theprimezebii@gmail.com";
  const resumeUrl = profile?.resume_url || "";
  const location = profile?.location || "Rawalpindi, Pakistan";

  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <div className="brand" style={{ marginBottom: 10 }}>
            <img src="/logo.svg" alt={`${name} Logo`} width="28" height="28" />
            <span>{name}</span>
          </div>
          <p style={{ color: "var(--muted)", fontSize: "0.88rem", lineHeight: 1.65, maxWidth: 340 }}>
            Building secure systems, clean full-stack applications, and AI-driven automation tools.
          </p>
          <p style={{ color: "var(--muted)", fontSize: "0.84rem", marginTop: 12, display: "inline-flex", alignItems: "center", gap: 6 }}>
            <MapPin size={14} color="#38bdf8" /> {location}
          </p>
        </div>
        <div>
          <h4 style={{ marginBottom: 12, color: "var(--text)" }}>Navigation</h4>
          <div className="footer-nav-grid">
            {["about", "services", "skills", "projects", "experience", "certifications", "education", "contact"].map((id) => (
              <button key={id} type="button" className="nav-link" style={{ textAlign: "left", textTransform: "capitalize" }} onClick={() => scrollTo(id)}>
                <ArrowRight size={13} color="#38bdf8" /> {id}
              </button>
            ))}
          </div>
        </div>
        <div>
          <h4 style={{ marginBottom: 12, color: "var(--text)" }}>Connect</h4>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {github && <a href={github} target="_blank" rel="noreferrer" className="btn btn-sm"><Github size={15} /> GitHub</a>}
            {linkedin && <a href={linkedin} target="_blank" rel="noreferrer" className="btn btn-sm"><Linkedin size={15} /> LinkedIn</a>}
            {email && <a href={`mailto:${email}`} className="btn btn-sm"><Mail size={15} /> Email</a>}
            {resumeUrl && <a href={resumeUrl} target="_blank" rel="noreferrer" className="btn btn-sm"><FileText size={15} /> Resume</a>}
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>&copy; {new Date().getFullYear()} {name}. All rights reserved.</span>
        
      </div>
    </footer>
  );
}
