import React, { useState, useEffect } from "react";
import { Menu, X, Sun, Moon } from "lucide-react";

const LINKS = [
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "blog", label: "Blog" },
  { id: "experience", label: "Experience" },
  { id: "contact", label: "Contact" },
];

export default function Navbar({ name = "Zohaib Madni", email = "theprimezebii@gmail.com" }) {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("portfolio_theme") || "dark");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("portfolio_theme", theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));

  const scrollTo = (id) => {
    setOpen(false);
    if (id === "blog") {
      window.location.hash = "#/blog";
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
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
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            style={{
              background: "transparent",
              border: "1px solid rgba(148,163,184,0.3)",
              borderRadius: 8,
              padding: 7,
              cursor: "pointer",
              color: theme === "dark" ? "#00FF66" : "#0f172a",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center"
            }}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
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
