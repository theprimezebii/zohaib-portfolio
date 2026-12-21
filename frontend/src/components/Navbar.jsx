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
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      return;
    }

    const getOffset = () => {
      const navEl = document.querySelector("header.nav");
      return navEl ? Math.ceil(navEl.getBoundingClientRect().height) + 12 : 96;
    };

    const scrollNow = (instant) => {
      const el = document.getElementById(id);
      if (!el) return false;
      const targetY = Math.max(0, el.getBoundingClientRect().top + window.scrollY - getOffset());
      const html = document.documentElement;
      const prev = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      window.scrollTo({ top: targetY, left: 0, behavior: instant ? "instant" : "smooth" });
      html.style.scrollBehavior = prev;
      return true;
    };

    const jumpToSection = (instant) => {
      let attempts = 0;
      let lastTop = null;
      let stable = 0;

      const tick = () => {
        const el = document.getElementById(id);
        attempts += 1;
        if (el && el.getBoundingClientRect().height > 0) {
          const top = el.getBoundingClientRect().top;
          if (lastTop !== null && Math.abs(top - lastTop) < 2) {
            stable += 1;
          } else {
            stable = 0;
          }
          lastTop = top;

          if (stable >= 3 || attempts >= 35) {
            scrollNow(instant);
            if (instant) {
              setTimeout(() => scrollNow(true), 180);
            }
            return;
          }
        }
        if (attempts < 90) requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    };

    if (window.location.hash !== "#/" && window.location.hash !== "") {
      if ("scrollRestoration" in history) {
        history.scrollRestoration = "manual";
      }
      const onReturn = () => {
        window.removeEventListener("hashchange", onReturn);
        requestAnimationFrame(() => requestAnimationFrame(() => jumpToSection(true)));
      };
      window.addEventListener("hashchange", onReturn, { once: true });
      window.location.hash = "#/";
      return;
    }

    jumpToSection(false);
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
