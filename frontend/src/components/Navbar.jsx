import React, { useState } from "react";
import { Menu, X } from "lucide-react";

const LINKS = [
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "certifications", label: "Certifications" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
];

export default function Navbar({ name = "Zohaib Madni", email = "theprimezebii@gmail.com" }) {
  const [open, setOpen] = useState(false);

  const scrollTo = (id) => {
    setOpen(false);
    if (window.location.hash !== "#/" && window.location.hash !== "") {
      window.location.hash = "#/";
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 120);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <header className="nav">
        <a href="#/" className="brand" onClick={() => setOpen(false)}>
          <img src="/logo.svg" alt={`${name} Logo`} width="28" height="28" />
          <span>{name}</span>
        </a>
        <nav className="nav-links">
          {LINKS.map((l) => (
            <button key={l.id} type="button" className="nav-link" onClick={() => scrollTo(l.id)}>
              {l.label}
            </button>
          ))}
        </nav>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {email && (
            <a href={`mailto:${email}`} className="btn btn-primary btn-sm">
              Hire Me
            </a>
          )}
          <button type="button" className="mobile-toggle" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>
      <div className={`mobile-menu ${open ? "open" : ""}`}>
        {LINKS.map((l) => (
          <button key={l.id} type="button" className="nav-link" style={{ textAlign: "left", fontSize: "0.98rem" }} onClick={() => scrollTo(l.id)}>
            {l.label}
          </button>
        ))}
      </div>
    </>
  );
}
