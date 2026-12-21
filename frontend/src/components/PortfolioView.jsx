import React, { useState, useEffect } from "react";
import AssistantWidget from "./AssistantWidget.jsx";
import PortfolioSkeleton from "./PortfolioSkeleton.jsx";
import { motion, useScroll, useSpring, useTransform, AnimatePresence } from "framer-motion";
import {
  ExternalLink, MapPin, Mail, Sparkles, Briefcase, Award, GraduationCap,
  FolderGit2, Calendar, Github, Linkedin, Shield, Network, Code2, Cpu,
  Send, FileText, Building2, Layers, ArrowUp
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: {
      delay: Math.min(i * 0.06, 0.32),
      duration: 0.62,
      ease: [0.16, 1, 0.3, 1]
    }
  })
};

const SERVICES = [
  { icon: Shield, title: "Cybersecurity & VAPT", desc: "Nmap reconnaissance, service enumeration, OpenVAS/GVM scanning, and practical security assessments." },
  { icon: Network, title: "IT Support & Networking", desc: "LAN cabling, hardware/printer troubleshooting, connectivity diagnostics, ZKTeco, and CCTV setup." },
  { icon: Code2, title: "Full-Stack Web Apps", desc: "Modern responsive apps with React, Vite, FastAPI, Flask, MongoDB Atlas, and Vercel deployments." },
  { icon: Cpu, title: "AI & Automation Tools", desc: "Custom Python automation utilities, local LLM workflows with Ollama, and desktop assistants." },
];

export default function PortfolioView({ activePortfolio, loading, err }) {
  const [form, setForm] = useState({ name: "", email: "", reason: "Internship / Job Opportunity", message: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState("");
  const [showTop, setShowTop] = useState(false);
  const [imgErrors, setImgErrors] = useState({});
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 32, mass: 0.4, restDelta: 0.001 });
  const { scrollY } = useScroll();
  const heroTextY = useTransform(scrollY, [0, 500], [0, -32]);
  const heroTextOpacity = useTransform(scrollY, [0, 460], [1, 0.35]);
  const heroAvatarY = useTransform(scrollY, [0, 500], [0, 24]);
  const heroAvatarScale = 1;
  const heroAvatarRotate = 0;

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const [sendErr, setSendErr] = useState("");

  const handleContact = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
    setSending(true); setSent(""); setSendErr("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.detail || "Failed to send message.");
      }
      setSent("Message sent! I will get back to you soon.");
      setForm({ name: "", email: "", reason: "Internship / Job Opportunity", message: "" });
    } catch (err) {
      setSendErr(err.message || "Could not send message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  if (loading && !activePortfolio) return <PortfolioSkeleton />;

  return (
    <motion.div key="portfolio" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="scroll-progress-bar" style={{ scaleX }} />
      {err && <div className="error-box">{err}</div>}
      {loading && (
        <div>
          <div className="welcome-banner">
            <div className="welcome-title gradient-text">Welcome to Zohaib Madni&apos;s Portfolio</div>
            <p style={{ color: "var(--muted)", fontSize: "0.94rem" }}>Preparing projects, skills, and experience...</p>
          </div>
          <section className="hero">
            <div>
              <div className="skeleton sk-pill" style={{ width: 210, height: 26 }} />
              <div className="skeleton sk-title" style={{ width: "78%", height: 52 }} />
              <div className="skeleton sk-line" style={{ width: "68%" }} />
              <div className="skeleton sk-line" style={{ width: "92%" }} />
              <div className="skeleton sk-line" style={{ width: "84%" }} />
              <div className="stats-row">
                <div className="skeleton" style={{ height: 64, borderRadius: 14 }} />
                <div className="skeleton" style={{ height: 64, borderRadius: 14 }} />
                <div className="skeleton" style={{ height: 64, borderRadius: 14 }} />
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <div className="skeleton sk-pill" style={{ width: 104, height: 38 }} />
                <div className="skeleton sk-pill" style={{ width: 104, height: 38 }} />
                <div className="skeleton sk-pill" style={{ width: 112, height: 38 }} />
              </div>
            </div>
            <div className="skeleton sk-avatar" />
          </section>
          <section className="section">
            <div className="skeleton sk-title" style={{ width: 180, height: 28 }} />
            <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
              {[1,2,3,4].map(n => (
                <div key={n} className="glass"><div className="skeleton" style={{ width: 44, height: 44, marginBottom: 14 }} /><div className="skeleton sk-line" style={{ width: "65%" }} /><div className="skeleton sk-line" /><div className="skeleton sk-line" style={{ width: "80%" }} /></div>
              ))}
            </div>
          </section>
          <section className="section">
            <div className="skeleton sk-title" style={{ width: 220, height: 28 }} />
            <div className="grid-2">
              {[1,2,3,4].map(n => (
                <div key={n} className="glass"><div className="skeleton sk-line" style={{ width: "45%", height: 20, marginBottom: 14 }} /><div>{[1,2,3,4,5].map(k => <span key={k} className="skeleton sk-pill" />)}</div></div>
              ))}
            </div>
          </section>
          <section className="section">
            <div className="skeleton sk-title" style={{ width: 210, height: 28 }} />
            <div className="grid">
              {[1,2,3].map(n => (
                <div key={n} className="glass"><div className="skeleton sk-img" /><div className="skeleton sk-line" style={{ width: "70%", height: 20 }} /><div className="skeleton sk-line" /><div className="skeleton sk-line" style={{ width: "82%" }} /></div>
              ))}
            </div>
          </section>
        </div>
      )}
      {activePortfolio && (() => {
        const p = activePortfolio.profile;
        const groups = p.skill_groups?.length > 0
          ? p.skill_groups
          : (p.skills?.length > 0 ? [{ category: "Core Skills", items: p.skills }] : []);

        return (
          <>
            {/* Hero / About Me (no dot) */}
            <section id="about" className="hero hero-pro" style={{ scrollMarginTop: 84 }}>
              <motion.div
                className="hero-pro-copy"
                initial={{ y: 16, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                style={{ y: heroTextY, opacity: heroTextOpacity }}>
                <div className="hero-eyebrow">Software Engineering &bull; Cybersecurity</div>
                <h1 className="gradient-text hero-pro-name">{p.full_name}</h1>
                <p className="hero-pro-tagline">{p.tagline}</p>
                <p className="hero-pro-bio">{p.bio}</p>

                <div className="hero-pro-actions">
                  {p.email && <a className="btn btn-primary" href={`mailto:${p.email}`}><Mail size={15} /> Hire Me</a>}
                  {p.resume_url && <a className="btn" href={p.resume_url} target="_blank" rel="noreferrer"><FileText size={15} /> Resume</a>}
                  {p.github && <a className="btn" href={p.github} target="_blank" rel="noreferrer"><Github size={15} /> GitHub</a>}
                  {p.linkedin && <a className="btn" href={p.linkedin} target="_blank" rel="noreferrer"><Linkedin size={15} /> LinkedIn</a>}
                </div>

                <div className="hero-metrics-bar">
                  <div className="hero-metric">
                    <span className="hero-metric-val">3.51</span>
                    <span className="hero-metric-lbl">CGPA &middot; BSSE</span>
                  </div>
                  <div className="hero-metric-sep" aria-hidden="true" />
                  <div className="hero-metric">
                    <span className="hero-metric-val">{p.projects?.length || 0}+</span>
                    <span className="hero-metric-lbl">Projects</span>
                  </div>
                  <div className="hero-metric-sep" aria-hidden="true" />
                  <div className="hero-metric">
                    <span className="hero-metric-val">{p.certifications?.length || 0}+</span>
                    <span className="hero-metric-lbl">Certifications</span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                className="hero-pro-media"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                style={{ y: heroAvatarY }}>
                <div className="hero-avatar-frame">
                  {p.avatar_base64
                    ? <img className="avatar hero-pro-avatar" src={p.avatar_base64} alt={p.full_name} />
                    : <div className="avatar-placeholder hero-pro-avatar">{(p.full_name || "U")[0].toUpperCase()}</div>}
                </div>
              </motion.div>
            </section>

            {/* Services */}
            <section id="services" className="section">
              <motion.h2 className="section-title" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }} variants={fadeUp}>
                <Cpu size={20} color="#38bdf8" /> Services
              </motion.h2>
              <p className="section-sub">How I can contribute to your team or project.</p>
              <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
                {SERVICES.map((srv, i) => {
                  const Icon = srv.icon;
                  return (
                    <motion.div key={i} className="glass card-equal" custom={i} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }} variants={fadeUp} whileHover={{ y: -5 }}>
                      <div className="service-icon"><Icon size={22} /></div>
                      <h3 style={{ fontSize: "1.08rem", marginBottom: 8 }}>{srv.title}</h3>
                      <p style={{ color: "var(--muted)", fontSize: "0.88rem", lineHeight: 1.6 }}>{srv.desc}</p>
                    </motion.div>
                  );
                })}
              </div>
            </section>

            {/* Categorized Skills */}
            {groups.length > 0 && (
              <section id="skills" className="section">
                <motion.h2 className="section-title" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }} variants={fadeUp}>
                  <Sparkles size={20} color="#38bdf8" /> Skills & Technical Stack
                </motion.h2>
                <p className="section-sub">Grouped by domain for quick scanning.</p>
                <div className="grid-2">
                  {groups.map((grp, i) => (
                    <motion.div key={i} className="glass card-equal" custom={i} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }} variants={fadeUp}>
                      <h3 style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "1.08rem", color: "var(--accent)" }}>
                        <Layers size={16} /> {grp.category}
                      </h3>
                      <div className="skills-wrap">
                        {grp.items?.map((s, j) => <span key={j} className="skill-pill">{s}</span>)}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {/* Projects with Hover Overlay + Mobile Action Buttons */}
            {p.projects?.length > 0 && (
              <section id="projects" className="section">
                <motion.h2 className="section-title" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }} variants={fadeUp}>
                  <FolderGit2 size={20} color="#38bdf8" /> Featured Projects
                </motion.h2>
                <p className="section-sub">Hover over a project preview on desktop (or use buttons below on mobile) for Live Demo & GitHub.</p>
                <div className="grid">
                  {p.projects.map((pr, i) => {
                    const live = pr.live_url || pr.link || "";
                    const gh = pr.github_url || "";
                    return (
                      <motion.article key={i} className="glass card-equal"
                        custom={i} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }} variants={fadeUp}>
                        <div className="card-img-wrap">
                          {pr.image_base64
                            ? <img src={pr.image_base64} alt={pr.title} className="card-img" loading="lazy" />
                            : <div className={`fb-rich fb-p-${i % 3}`}>
                          <div className="fb-chrome">
                            <span className="fb-dot r" /><span className="fb-dot y" /><span className="fb-dot g" />
                          </div>
                          {i % 3 === 0 && (
                            <div className="fb-terminal">
                              <div className="fb-tline w65 a1" />
                              <div className="fb-tline w85" />
                              <div className="fb-tline w45 a2" />
                              <div className="fb-tline w72" />
                              <div className="fb-tline w35 a3" />
                            </div>
                          )}
                          {i % 3 === 1 && (
                            <div className="fb-bars">
                              <span style={{ height: "38%" }} />
                              <span style={{ height: "72%" }} />
                              <span style={{ height: "54%" }} />
                              <span style={{ height: "90%" }} />
                              <span style={{ height: "64%" }} />
                              <span style={{ height: "82%" }} />
                            </div>
                          )}
                          {i % 3 === 2 && (
                            <div className="fb-nodes">
                              <span className="fb-node n1" />
                              <span className="fb-node n2" />
                              <span className="fb-node n3" />
                              <span className="fb-node n4" />
                              <span className="fb-line l1" />
                              <span className="fb-line l2" />
                              <span className="fb-line l3" />
                            </div>
                          )}
                        </div>}
                          {(live || gh) && (
                            <div className="hover-overlay">
                              {live && <a href={live} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm"><ExternalLink size={14} /> Live</a>}
                              {gh && <a href={gh} target="_blank" rel="noreferrer" className="btn btn-sm"><Github size={14} /> GitHub</a>}
                            </div>
                          )}
                        </div>
                        <div className="card-body">
                          <h3 style={{ fontSize: "1.1rem", lineHeight: 1.3 }}>{pr.title}</h3>
                          <p className="card-desc">{pr.description}</p>
                          <div className="card-footer">
                            <div>{pr.tech?.map((t, j) => <span key={j} className="chip">{t}</span>)}</div>
                            {(live || gh) && (
                              <div className="action-row mobile-actions">
                                {live && <a href={live} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm"><ExternalLink size={13} /> Live Demo</a>}
                                {gh && <a href={gh} target="_blank" rel="noreferrer" className="btn btn-sm"><Github size={13} /> GitHub</a>}
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Experience Section */}
            {p.experience?.length > 0 && (
              <section id="experience" className="section">
                <motion.h2 className="section-title" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }} variants={fadeUp}>
                  <Briefcase size={20} color="#38bdf8" /> Experience
                </motion.h2>
                <p className="section-sub">Hands-on internships, networking, security, and volunteer roles.</p>
                <div className="exp-list">
                  {p.experience.map((ex, i) => (
                    <motion.div key={i} className="glass exp-card" custom={i} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }} variants={fadeUp}>
                      <div className="exp-icon"><Building2 size={20} /></div>
                      <div>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10, marginBottom: 6 }}>
                          <div>
                            <h3 style={{ fontSize: "1.14rem" }}>{ex.role}</h3>
                            <p style={{ color: "var(--accent)", fontWeight: 600, fontSize: "0.92rem", marginTop: 2 }}>{ex.company}</p>
                          </div>
                          <span className="timeline-date"><Calendar size={12} /> {ex.period}</span>
                        </div>
                        <p style={{ color: "var(--muted)", fontSize: "0.91rem", lineHeight: 1.65 }}>{ex.details}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {/* Certifications with Fallback & View Certificate Button */}
            {p.certifications?.length > 0 && (
              


      <section id="certifications" className="section">
                <motion.h2 className="section-title" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }} variants={fadeUp}>
                  <Award size={20} color="#38bdf8" /> Certifications & Training
                </motion.h2>
                <p className="section-sub">Verified coursework, bootcamps, and technical badges.</p>
                <div className="grid-certs">
                  {p.certifications.map((c, i) => (
                    <motion.article key={i} className="glass card-equal" custom={i} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }} variants={fadeUp} whileHover={{ y: -5 }}>
                      <div className="card-img-wrap">
                        {c.image_base64 && !imgErrors[`c-${i}`]
                          ? <img src={c.image_base64} alt={c.title} className="card-img" loading="lazy" onError={() => setImgErrors(e => ({ ...e, [`c-${i}`]: true }))} />
                          : <div className={`fb-cert-frame fb-c-${i % 4}`}>
                          <div className="fb-cert-inner">
                            <div className="fb-cert-text">
                              <span className="fb-cert-name">{p.full_name || "Zohaib Madni"}</span>
                              <span className="fb-cert-sub">{c.issuer}</span>
                            </div>
                            <div className="fb-seal">
                              <Award size={24} />
                            </div>
                          </div>
                        </div>}
                      </div>
                      <div className="card-body">
                        <h3 style={{ fontSize: "1.02rem", lineHeight: 1.3 }}>{c.title}</h3>
                        <p style={{ color: "var(--accent)", fontSize: "0.86rem", marginTop: 6 }}>{c.issuer}</p>
                        <div className="card-footer">
                          {c.year && <span className="timeline-date" style={{ alignSelf: "flex-start" }}>{c.year}</span>}
                          {c.link && (
                            <a href={c.link} target="_blank" rel="noreferrer" className="btn btn-sm">
                              <ExternalLink size={13} /> View Certificate
                            </a>
                          )}
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              </section>
            )}

            {/* Education */}
            {p.education?.length > 0 && (
              <section id="education" className="section">
                <motion.h2 className="section-title" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }} variants={fadeUp}>
                  <GraduationCap size={20} color="#38bdf8" /> Education
                </motion.h2>
                <div className="grid-2">
                  {p.education.map((ed, i) => (
                    <motion.article key={i} className="glass edu-card" custom={i} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }} variants={fadeUp} whileHover={{ y: -4 }}>
                      <div className="edu-header">
                        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                          <div className="edu-icon-box"><GraduationCap size={22} /></div>
                          <div>
                            <h3 style={{ fontSize: "1.14rem", lineHeight: 1.3 }}>{ed.degree}</h3>
                            <p style={{ color: "var(--accent)", marginTop: 4, fontSize: "0.92rem", fontWeight: 500 }}>{ed.institution}</p>
                          </div>
                        </div>
                        <span className="timeline-date"><Calendar size={12} /> {ed.period}</span>
                      </div>
                      {ed.details && (
                        <div className="edu-meta">
                          <p>{ed.details}</p>
                        </div>
                      )}
                    </motion.article>
                  ))}
                </div>
              </section>
            )}

            {/* Get In Touch */}
            <section id="contact" className="section">
              <div className="contact-card-wrap">
                <motion.h2 className="section-title" style={{ justifyContent: "center" }} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.12 }} variants={fadeUp}>
                  <Mail size={20} color="#38bdf8" /> Get In Touch
                </motion.h2>
                <p className="section-sub" style={{ textAlign: "center" }}>
                  Send a message directly - it goes straight to my inbox.
                </p>
                <form className="glass" onSubmit={handleContact}>
                  {sendErr && <div className="error-box">{sendErr}</div>}
                  {sent && <div className="ok-box">{sent}</div>}
                  <div className="grid-2" style={{ marginTop: 0, gap: 16 }}>
                    <div>
                      <label>Your Name</label>
                      <input className="input" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Recruiter Name" />
                    </div>
                    <div>
                      <label>Your Email</label>
                      <input className="input" type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="name@company.com" />
                    </div>
                  </div>
                  <label>Reason for Contact</label>
                  <select className="select" value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })}>
                    <option value="Internship / Job Opportunity">Internship / Job Opportunity</option>
                    <option value="Freelance / Project Inquiry">Freelance / Project Inquiry</option>
                    <option value="Cybersecurity / IT Support">Cybersecurity / IT Support</option>
                    <option value="Networking / Collaboration">Networking / Collaboration</option>
                    <option value="General Question">General Question</option>
                  </select>
                  <label>Message</label>
                  <textarea className="textarea" required value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} placeholder="Tell me about the role or project..." />
                  <button type="submit" className="btn btn-primary" disabled={sending} style={{ width: "100%", padding: "12px 18px" }}>
                    <Send size={15} /> {sending ? "Sending..." : "Send Message"}
                  </button>
                </form>
              

    </div>
            </section>
          </>
        );
      })()}
      <AssistantWidget name={activePortfolio?.profile?.assistant_name || "ZOLF"} greeting={activePortfolio?.profile?.assistant_greeting || "Hey! Ask me about skills, projects, experience, certifications, or how to get in touch."} />
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            className="back-to-top"
            aria-label="Back to top"
            initial={{ opacity: 0, scale: 0.7, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: 16 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <svg className="btt-ring" viewBox="0 0 52 52">
              <circle cx="26" cy="26" r="23" fill="none" stroke="rgba(56,189,248,0.18)" strokeWidth="2.5" />
              <motion.circle cx="26" cy="26" r="23" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" style={{ pathLength: scrollYProgress }} />
            </svg>
            <ArrowUp size={18} />
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
