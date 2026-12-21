import React, { useState } from "react";
import {
  ArrowLeft,
  Copy,
  Check,
  Calendar,
  Tag,
  BookOpen,
  ExternalLink,
  Link2,
  Clock,
  Shield,
  Terminal,
  Cpu,
  Network,
  ArrowUpRight
} from "lucide-react";

function estimateReadTime(content = "") {
  const words = content.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
}

function hashSeed(str = "") {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

const FALLBACK_THEMES = [
  {
    bg:
      "radial-gradient(ellipse 70% 60% at 15% 20%, rgba(0,255,102,0.20), transparent 60%)," +
      "radial-gradient(ellipse 65% 65% at 88% 82%, rgba(0,212,255,0.16), transparent 60%)," +
      "linear-gradient(135deg, #050911 0%, #08121c 50%, #061311 100%)",
    grid: "linear-gradient(rgba(0,255,102,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,102,0.06) 1px, transparent 1px)",
    accent: "#00FF66",
    accent2: "#00d4ff",
    Icon: Shield,
    variant: 0,
  },
  {
    bg:
      "radial-gradient(ellipse 70% 60% at 80% 20%, rgba(0,212,255,0.22), transparent 60%)," +
      "radial-gradient(ellipse 65% 65% at 20% 80%, rgba(99,102,241,0.18), transparent 60%)," +
      "linear-gradient(135deg, #050814 0%, #0a1426 55%, #07101f 100%)",
    grid: "linear-gradient(rgba(0,212,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.06) 1px, transparent 1px)",
    accent: "#00d4ff",
    accent2: "#818cf8",
    Icon: Cpu,
    variant: 1,
  },
  {
    bg:
      "radial-gradient(ellipse 65% 65% at 50% 15%, rgba(16,185,129,0.22), transparent 60%)," +
      "radial-gradient(ellipse 60% 60% at 85% 85%, rgba(0,255,102,0.14), transparent 60%)," +
      "linear-gradient(135deg, #040d0a 0%, #081c16 55%, #05110e 100%)",
    grid: "linear-gradient(rgba(16,185,129,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(16,185,129,0.06) 1px, transparent 1px)",
    accent: "#10b981",
    accent2: "#00FF66",
    Icon: Terminal,
    variant: 2,
  },
  {
    bg:
      "radial-gradient(ellipse 70% 60% at 25% 80%, rgba(56,189,248,0.20), transparent 60%)," +
      "radial-gradient(ellipse 60% 60% at 80% 25%, rgba(45,212,191,0.18), transparent 60%)," +
      "linear-gradient(135deg, #050a12 0%, #091824 55%, #06131c 100%)",
    grid: "linear-gradient(rgba(45,212,191,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(45,212,191,0.06) 1px, transparent 1px)",
    accent: "#2dd4bf",
    accent2: "#38bdf8",
    Icon: Network,
    variant: 3,
  },
];

function FallbackArtwork({ seed = "", index = 0, height = 185, showIcon = true }) {
  const theme = FALLBACK_THEMES[(hashSeed(seed) + index) % FALLBACK_THEMES.length];
  const IconComp = theme.Icon;
  const gradId = `mesh-${theme.variant}-${index}`;

  return (
    <div
      style={{
        height,
        width: "100%",
        position: "relative",
        overflow: "hidden",
        background: theme.bg,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: theme.grid,
          backgroundSize: theme.variant % 2 === 0 ? "28px 28px" : "36px 36px",
        }}
      />
      <svg
        viewBox="0 0 400 180"
        preserveAspectRatio="none"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.55 }}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={theme.accent} stopOpacity="0.7" />
            <stop offset="100%" stopColor={theme.accent2} stopOpacity="0.7" />
          </linearGradient>
        </defs>
        {theme.variant === 0 && (
          <>
            <path d="M-10,140 Q90,70 190,115 T410,60" fill="none" stroke={`url(#${gradId})`} strokeWidth="1.6" />
            <path d="M-10,165 Q120,95 230,135 T410,95" fill="none" stroke={`url(#${gradId})`} strokeWidth="1" opacity="0.55" />
            <circle cx="95" cy="96" r="3" fill={theme.accent} />
            <circle cx="190" cy="115" r="3.5" fill={theme.accent2} />
            <circle cx="305" cy="92" r="3" fill={theme.accent} />
          </>
        )}
        {theme.variant === 1 && (
          <>
            <polyline points="20,150 90,150 120,95 210,95 250,55 380,55" fill="none" stroke={`url(#${gradId})`} strokeWidth="1.6" />
            <polyline points="40,120 150,120 190,145 320,145 360,100" fill="none" stroke={`url(#${gradId})`} strokeWidth="1" opacity="0.5" />
            <circle cx="120" cy="95" r="3.5" fill={theme.accent} />
            <circle cx="250" cy="55" r="3.5" fill={theme.accent2} />
            <circle cx="320" cy="145" r="3" fill={theme.accent} />
          </>
        )}
        {theme.variant === 2 && (
          <>
            <line x1="0" y1="160" x2="220" y2="0" stroke={`url(#${gradId})`} strokeWidth="1.2" opacity="0.55" />
            <line x1="120" y1="180" x2="340" y2="20" stroke={`url(#${gradId})`} strokeWidth="1.5" />
            <line x1="220" y1="180" x2="400" y2="55" stroke={`url(#${gradId})`} strokeWidth="1" opacity="0.45" />
            <circle cx="230" cy="100" r="4" fill={theme.accent} />
            <circle cx="110" cy="80" r="2.8" fill={theme.accent2} />
          </>
        )}
        {theme.variant === 3 && (
          <>
            <circle cx="310" cy="90" r="55" fill="none" stroke={`url(#${gradId})`} strokeWidth="1.2" opacity="0.6" />
            <circle cx="310" cy="90" r="95" fill="none" stroke={`url(#${gradId})`} strokeWidth="1" opacity="0.35" />
            <line x1="0" y1="90" x2="400" y2="90" stroke={`url(#${gradId})`} strokeWidth="0.9" opacity="0.3" />
            <circle cx="310" cy="90" r="3.5" fill={theme.accent} />
            <circle cx="255" cy="90" r="2.8" fill={theme.accent2} />
          </>
        )}
      </svg>
      {showIcon && (
        <div
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            width: 34,
            height: 34,
            borderRadius: 10,
            background: "rgba(5, 9, 17, 0.72)",
            border: `1px solid ${theme.accent}44`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: theme.accent,
          }}
        >
          <IconComp size={16} />
        </div>
      )}
    </div>
  );
}

function CopyBlock({ code }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div style={{
      position: "relative",
      margin: "18px 0",
      background: "#050910",
      border: "1px solid rgba(0, 255, 102, 0.22)",
      borderRadius: 12,
      padding: "16px 52px 16px 18px",
      fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
      fontSize: 13.5,
      lineHeight: 1.65,
      overflowX: "auto",
      boxShadow: "0 10px 28px rgba(0,0,0,0.4)"
    }}>
      <button
        type="button"
        onClick={handleCopy}
        title={copied ? "Copied!" : "Copy snippet"}
        aria-label="Copy code snippet"
        style={{
          position: "absolute",
          top: 10,
          right: 10,
          background: copied ? "rgba(0, 255, 102, 0.18)" : "rgba(255,255,255,0.07)",
          border: "1px solid rgba(0, 255, 102, 0.3)",
          borderRadius: 7,
          color: "#00FF66",
          padding: "6px 8px",
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          gap: 4
        }}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
      </button>
      <pre style={{ margin: 0, whiteSpace: "pre-wrap", color: "#e2e8f0" }}>{code}</pre>
    </div>
  );
}

function renderContent(content = "") {
  const parts = content.split(/(```[\s\S]*?```)/g);
  return parts.map((part, i) => {
    if (part.startsWith("```") && part.endsWith("```")) {
      const code = part.replace(/^```[a-zA-Z]*\n?/, "").replace(/```$/, "");
      return <CopyBlock key={i} code={code} />;
    }
    return (
      <div
        key={i}
        className="blog-prose"
        dangerouslySetInnerHTML={{ __html: part }}
      />
    );
  });
}

export default function BlogView({ activePortfolio, onBack }) {
  const posts = (activePortfolio?.profile?.blog_posts || []).filter((p) => p.published !== false);
  const [selected, setSelected] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  return (
    <section style={{ padding: "28px 0 68px", minHeight: "82vh" }}>
      <style>{`
        .blog-prose { color: #e2e8f0; font-size: 16px; line-height: 1.85; }
        .blog-prose p { margin: 0 0 14px; }
        .blog-prose b, .blog-prose strong { color: #ffffff; font-weight: 800; }
        .blog-prose i, .blog-prose em { color: #bae6fd; }
        .blog-prose u { text-decoration-color: #00ff66; text-decoration-thickness: 2px; text-underline-offset: 3px; }
        .blog-prose a { color: #00e5ff; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
        .blog-prose a:hover { color: #00ff66; }
        .blog-prose ul, .blog-prose ol { margin: 12px 0 16px 24px; padding-left: 8px; }
        .blog-prose li { margin-bottom: 8px; }
        .blog-prose mark { background: #00ff66; color: #05070c; font-weight: 700; padding: 1px 6px; border-radius: 4px; }

        .blog-card {
          border: 1.5px solid rgba(0, 229, 255, 0.28);
          border-radius: 16px;
          overflow: hidden;
          background: #0d1320;
          color: #f8fafc;
          display: flex;
          flex-direction: column;
          cursor: pointer;
          transition: transform 0.18s ease, border-color 0.18s ease;
        }
        .blog-card:hover { transform: translateY(-3px); border-color: #00ff66; }
        .blog-card-img { width: 100%; height: 185px; object-fit: cover; display: block; }

        .blog-reader-card {
          background: #0d1320 !important;
          color: #f8fafc !important;
          border: 1.5px solid rgba(0, 229, 255, 0.35) !important;
          border-radius: 18px !important;
          overflow: hidden !important;
        }

        .blog-ref-link {
          display: inline-flex; align-items: center; gap: 8px; padding: 9px 15px; border-radius: 10px;
          background: #00ff66; border: 1px solid #00ff66; color: #05070c;
          text-decoration: none; font-size: 13.5px; font-weight: 700;
        }
        .blog-ref-link:hover { background: #00e5ff; border-color: #00e5ff; color: #05070c; }

        .blog-tag-pill {
          font-size: 11.5px; font-weight: 700; padding: 4px 10px; border-radius: 999px;
          background: #172236; border: 1px solid #00e5ff; color: #00e5ff;
          display: inline-flex; align-items: center; gap: 4px;
        }

        /* High-contrast Light Mode (distinct backdrop vs card, zero same-family wash) */
        html[data-theme="light"] section { background: #e6ecf2 !important; }
        html[data-theme="light"] .blog-card {
          background: #ffffff !important;
          color: #0f172a !important;
          border: 1.5px solid #0f172a !important;
          box-shadow: 0 10px 24px rgba(15, 23, 42, 0.12) !important;
        }
        html[data-theme="light"] .blog-card h2 { color: #0f172a !important; }
        html[data-theme="light"] .blog-card p { color: #1e293b !important; }

        html[data-theme="light"] .blog-reader-card {
          background: #ffffff !important;
          color: #0f172a !important;
          border: 1.5px solid #0f172a !important;
          box-shadow: 0 14px 32px rgba(15, 23, 42, 0.14) !important;
        }
        html[data-theme="light"] .blog-ref-heading { color: #0f172a !important; }
        .blog-ref-icon { color: #00ff66; }
        html[data-theme="light"] .blog-ref-icon { color: #047857 !important; }
        html[data-theme="light"] .blog-reader-body {
          background: #ffffff !important;
          color: #0f172a !important;
        }
        @media (max-width: 640px) {
          .container { padding-left: 14px !important; padding-right: 14px !important; }
          .blog-hero-header { padding: 20px 16px !important; }
          .blog-reader-card { border-radius: 14px !important; }
          .blog-reader-body { padding: 18px 14px !important; font-size: 15px !important; line-height: 1.68 !important; overflow-wrap: anywhere; }
          .blog-reader-body pre, .blog-reader-body code { max-width: 100%; overflow-x: auto; white-space: pre-wrap; word-break: break-word; }
          .blog-reader-body h2 { font-size: 1.25rem !important; }
          .blog-reader-body h3 { font-size: 1.08rem !important; }
        }

        html[data-theme="light"] .blog-prose { color: #1e293b !important; }
        html[data-theme="light"] .blog-prose b, html[data-theme="light"] .blog-prose strong { color: #0f172a !important; }
        html[data-theme="light"] .blog-prose i, html[data-theme="light"] .blog-prose em { color: #312e81 !important; }
        html[data-theme="light"] .blog-prose u { text-decoration-color: #047857 !important; }
        html[data-theme="light"] .blog-prose a { color: #047857 !important; }
        html[data-theme="light"] .blog-prose mark { background: #fde047 !important; color: #0f172a !important; }

          background: #0f172a !important;
          border-color: #0f172a !important;
          color: #ffffff !important;
        }
        html[data-theme="light"] .blog-ref-link {
          background: #047857 !important;
          border-color: #047857 !important;
          color: #ffffff !important;
        }
        html[data-theme="light"] .blog-ref-link:hover {
          background: #0f172a !important;
          border-color: #0f172a !important;
          color: #ffffff !important;
        }
        html[data-theme="light"] .blog-hero-header h1 { color: #ffffff !important; }
        html[data-theme="light"] .blog-hero-header p, html[data-theme="light"] .blog-hero-header span { color: #f1f5f9 !important; }
      `}</style>

      <div className="container" style={{ maxWidth: 1040 }}>
        {/* Compact top bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              if (selected) {
                setSelected(null);
                window.scrollTo({ top: 0, behavior: "smooth" });
              } else {
                onBack?.();
              }
            }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              borderColor: "rgba(0,255,102,0.28)",
              padding: "8px 14px"
            }}
          >
            <ArrowLeft size={15} />
            {selected ? "Back to Blogs" : "Back to Portfolio"}
          </button>

          <span style={{
            fontSize: 13,
            color: "#94a3b8",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "6px 12px",
            borderRadius: 999,
            border: "1px solid rgba(255,255,255,0.08)",
            background: "rgba(255,255,255,0.03)"
          }}>
            <BookOpen size={14} color="#00FF66" />
            {posts.length} published article{posts.length === 1 ? "" : "s"}
          </span>
        </div>

        {!selected ? (
          <>
            <div style={{ marginBottom: 26 }}>
              <h1 style={{ margin: "0 0 8px", fontSize: "clamp(28px, 4vw, 40px)", letterSpacing: "-0.02em" }}>
                Technical Blog &amp; Research
              </h1>
              <p style={{ color: "#94a3b8", margin: 0, fontSize: 15.5, maxWidth: 640 }}>
                Write-ups, cybersecurity labs, architecture notes, and hands-on engineering breakdowns.
              </p>
            </div>

            {posts.length === 0 ? (
              <div className="card" style={{ padding: 40, textAlign: "center", color: "#94a3b8" }}>
                No articles published yet. Add your first post from <strong>#/admin</strong>.
              </div>
            ) : (
              <div style={{ display: "grid", gap: 22, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))" }}>
                {posts.map((post, i) => (
                  <article
                    key={post.slug || i}
                    className="blog-card"
                    onClick={() => {
                      setSelected(post);
                      setSelectedIndex(i);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    <div style={{ overflow: "hidden" }}>
                      {post.image_base64 ? (
                        <img
                          src={post.image_base64}
                          alt={post.title}
                          className="blog-card-img"
                        />
                      ) : (
                        <FallbackArtwork seed={post.slug || post.title} index={i} height={185} showIcon={true} />
                      )}
                    </div>

                    <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12, color: "#00FF66" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                          <Calendar size={12} /> {post.date || "Recent"}
                        </span>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "#94a3b8" }}>
                          <Clock size={12} /> {estimateReadTime(post.content)}
                        </span>
                      </div>

                      <h2 style={{ margin: 0, fontSize: 19, lineHeight: 1.35, color: "#f8fafc" }}>
                        {post.title}
                      </h2>

                      {post.summary && (
                        <p style={{ margin: 0, color: "#94a3b8", fontSize: 14, lineHeight: 1.6, flex: 1 }}>
                          {post.summary}
                        </p>
                      )}

                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginTop: 6, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          {(post.tags || []).slice(0, 3).map((t, ti) => (
                            <span key={ti} className="blog-tag-pill">
                              <Tag size={10} /> {t}
                            </span>
                          ))}
                        </div>
                        <span style={{ color: "#00d4ff", display: "inline-flex", alignItems: "center", gap: 3, fontSize: 12.5, fontWeight: 600, whiteSpace: "nowrap" }}>
                          Read <ArrowUpRight size={14} />
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        ) : (
          <article
            className="card blog-reader-card"
            style={{
              padding: 0,
              overflow: "hidden",
              borderRadius: 18,
              border: "1px solid rgba(255,255,255,0.1)",
              background: "rgba(10, 14, 22, 0.94)",
              boxShadow: "0 20px 50px rgba(0,0,0,0.45)"
            }}
          >
            {/* Header Banner: uses the same cover image or unique post artwork */}
            <div className="blog-hero-header" style={{ position: "relative", overflow: "hidden" }}>
              {selected.image_base64 ? (
                <img
                  src={selected.image_base64}
                  alt={selected.title}
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <div style={{ position: "absolute", inset: 0 }}>
                  <FallbackArtwork seed={selected.slug || selected.title} index={selectedIndex} height="100%" showIcon={false} />
                </div>
              )}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(180deg, rgba(5,8,13,0.35) 0%, rgba(5,8,13,0.78) 65%, rgba(10,14,22,0.98) 100%)"
                }}
              />
              <div style={{ position: "relative", zIndex: 1, padding: "clamp(32px, 5vw, 52px) clamp(22px, 4.5vw, 44px) clamp(22px, 3.5vw, 34px)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 13, color: "#00FF66", marginBottom: 10, flexWrap: "wrap" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <Calendar size={13} /> {selected.date || "Recent"}
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#cbd5e1" }}>
                    <Clock size={13} /> {estimateReadTime(selected.content)}
                  </span>
                </div>
                <h1 style={{ margin: "0 0 12px", fontSize: "clamp(24px, 3.8vw, 38px)", lineHeight: 1.22, color: "#f8fafc", letterSpacing: "-0.02em" }}>
                  {selected.title}
                </h1>
                {selected.summary && (
                  <p style={{ fontSize: 16.5, color: "#cbd5e1", margin: 0, maxWidth: 780, lineHeight: 1.6 }}>
                    {selected.summary}
                  </p>
                )}
              </div>
            </div>

            {/* Article Body */}
            <div className="blog-reader-body" style={{ padding: "clamp(20px, 4vw, 40px)" }}>
              {(selected.tags || []).length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}>
                  {selected.tags.map((t, ti) => (
                    <span key={ti} className="blog-tag-pill" style={{ fontSize: 12, padding: "5px 11px" }}>
                      <Tag size={11} /> {t}
                    </span>
                  ))}
                </div>
              )}

              <div>{renderContent(selected.content || "")}</div>

              {/* References / External Links at the end */}
              {(selected.links || []).length > 0 && (
                <div style={{ marginTop: 36, paddingTop: 22, borderTop: "1px solid rgba(255,255,255,0.1)" }}>
                  <h3 className="blog-ref-heading" style={{ margin: "0 0 14px", fontSize: 16, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 8, color: "#f8fafc" }}>
                    <Link2 size={16} className="blog-ref-icon" /> References &amp; Links
                  </h3>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                    {selected.links.map((lnk, li) => (
                      <a
                        key={li}
                        href={lnk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="blog-ref-link"
                      >
                        <ExternalLink size={14} /> {lnk.label || lnk.url}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </article>
        )}
      </div>
    </section>
  );
}
