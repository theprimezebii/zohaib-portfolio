import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, Save, LogOut, Square, RefreshCw } from "lucide-react";
import ToastPopup from "./ToastPopup.jsx";
import DbSettings from "./DbSettings.jsx";
import AdminMessages from "./AdminMessages.jsx";
import AdminAssistantSettings from "./AdminAssistantSettings.jsx";

export default function AdminPanel({
  token, setToken, meUser, setMeUser, profile, setProfile, request, cancel
}) {
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const markDirtyAndSetProfile = (next) => {
    setHasUnsavedChanges(true);
    setProfile(next);
  };

  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (!hasUnsavedChanges) return;
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasUnsavedChanges]);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [newCat, setNewCat] = useState("");
  const [newCatItems, setNewCatItems] = useState("");
  const [proj, setProj] = useState({ title: "", description: "", tech: "", live_url: "", github_url: "", image_base64: "" });
  const [exp, setExp] = useState({ role: "", company: "", period: "", details: "" });
  const [cert, setCert] = useState({ title: "", issuer: "", year: "", link: "", image_base64: "" });
  const [blogPost, setBlogPost] = useState({ slug: "", title: "", summary: "", content: "", tags: "", date: "", image_base64: "", published: true });
  const [edu, setEdu] = useState({ degree: "", institution: "", period: "", details: "" });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [toast, setToast] = useState(null);
  const [dbLoaded, setDbLoaded] = useState(false);

  const notify = (title, message, type = "ok") => setToast({ title, message, type });

  const loadFromDb = async (showToast = false) => {
    if (!token) return;
    setLoading(true);
    setErr("");
    try {
      const data = await request("/portfolio/me", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const nextProfile = data?.profile || data;
      if (nextProfile && nextProfile.full_name) {
        const merged = { skill_groups: [], certifications: [], education: [], blog_posts: [], visible_sections: {}, resume_url: "", ...nextProfile };
        setProfile(merged);
        localStorage.setItem("admin_profile_cache", JSON.stringify(merged));
        setDbLoaded(true);
        if (showToast) notify("Synced from Database", "Latest portfolio data loaded from MongoDB Atlas.");
      }
    } catch (e) {
      try {
        const fallback = await request("/primary", { cache: "no-store" });
        if (fallback?.profile?.full_name) {
          const merged = { skill_groups: [], certifications: [], education: [], blog_posts: [], visible_sections: {}, resume_url: "", ...fallback.profile };
          setProfile(merged);
          setDbLoaded(true);
          if (showToast) notify("Synced (Fallback)", "Loaded latest live portfolio from MongoDB Atlas.");
          return;
        }
      } catch {}
      if (e.name !== "AbortError") {
        setErr(e.message);
        notify("Database Sync Failed", e.message, "error");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadFromDb(false);
  }, [token]);

  const readImageFile = (file, cb) => {
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) { setErr("Image must be under 1.5 MB."); return; }
    const reader = new FileReader();
    reader.onload = () => cb(reader.result);
    reader.readAsDataURL(file);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    if (username.trim().length < 3 || password.length < 4) {
      setErr("Username must be at least 3 chars and password at least 4 chars.");
      return;
    }
    setLoading(true); setErr(""); setMsg("");
    try {
      const data = await request("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password })
      });
      localStorage.setItem("pf_token", data.token);
      localStorage.setItem("pf_user", data.username);
      setToken(data.token); setMeUser(data.username);
      setProfile({ skill_groups: [], certifications: [], education: [], blog_posts: [], visible_sections: {}, resume_url: "", ...data.profile });
      setMsg("Logged in!");
    } catch (e) {
      setErr(e.name === "AbortError" ? "Request cancelled or timed out." : e.message);
    } finally { setLoading(false); }
  };

  const saveProfile = async () => {
    if (!dbLoaded && !profile.full_name?.trim()) {
      notify("Save Blocked", "Profile hasn't loaded from the database yet. Click Sync from DB first.", "error");
      return;
    }
    setLoading(true); setErr(""); setMsg("");
    try {
      await request("/portfolio/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(profile)
      });
      setMsg(`Saved! Portfolio live at ${window.location.origin}/#/`);
      notify("Changes Saved", "Your profile, projects, skills, and settings were updated in MongoDB Atlas.");
    } catch (e) {
      const em = e.name === "AbortError" ? "Save cancelled or timed out." : e.message;
      setErr(em);
      notify("Save Failed", em, "error");
    } finally { setLoading(false); }
  };

  const logout = () => {
    localStorage.removeItem("pf_token"); localStorage.removeItem("pf_user");
    setToken(""); setMeUser(""); setMsg(""); setErr("");
  };

  return (
    <motion.div key="admin" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      {err && <div className="error-box">{err}</div>}
      {msg && <div className="ok-box">{msg}</div>}

      {!token ? (
        <form className="glass" style={{ maxWidth: 440, margin: "40px auto" }} onSubmit={handleAuth}>
          <h2 style={{ marginBottom: 6 }}>Sign In</h2>
          <p style={{ color: "var(--muted)", fontSize: "0.88rem", marginBottom: 18 }}>Sign in to update your portfolio.</p>
          <label>Username</label>
          <input className="input" value={username} onChange={e => setUsername(e.target.value)} placeholder="zohaib" />
          <label>Password</label>
          <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" />
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-primary" disabled={loading} type="submit">{loading ? "Working..." : "Sign In"}</button>
            {loading && <button type="button" className="btn btn-danger" onClick={cancel}><Square size={14} /> Stop</button>}
          </div>
        </form>
      ) : (
        <div style={{ display: "grid", gap: 20 }}>
          <div className="glass" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
            <div>
              <h2>Editing: <span style={{ color: "var(--accent)" }}>@{meUser}</span></h2>
              <a href="#/" style={{ color: "var(--muted)", fontSize: "0.88rem" }}>View live portfolio ?</a>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn" type="button" onClick={() => loadFromDb(true)} disabled={loading}><RefreshCw size={15} /> Sync from DB</button>
              <button className="btn btn-primary" onClick={saveProfile} disabled={loading}><Save size={15} /> {loading ? "Saving..." : "Save Changes"}</button>
              {loading && <button className="btn btn-danger" onClick={cancel}><Square size={14} /> Cancel</button>}
              <button className="btn" onClick={logout}><LogOut size={15} /> Logout</button>
            </div>
          </div>

          <AdminAssistantSettings token={token} request={request} />
          <AdminMessages token={token} request={request} />
          <DbSettings token={token} request={request} cancel={cancel} />

          <div className="glass">
            <h3 style={{ marginBottom: 12 }}>Basic Profile, Resume & Photo</h3>
            <label>Full Name</label>
            <input required minLength={2} maxLength={80} className="input" value={profile.full_name} onChange={e => markDirtyAndSetProfile({ ...profile, full_name: e.target.value })} />
            <label>Tagline / Role</label>
            <input className="input" value={profile.tagline} onChange={e => markDirtyAndSetProfile({ ...profile, tagline: e.target.value })} />
            <label>Bio</label>
            <textarea className="textarea" value={profile.bio} onChange={e => markDirtyAndSetProfile({ ...profile, bio: e.target.value })} />
            <label>Profile Picture (max 1.5 MB)</label>
            <input className="input" type="file" accept="image/*" onChange={e => readImageFile(e.target.files?.[0], (b64) => setProfile(p => ({ ...p, avatar_base64: b64 })))} />
            <div className="grid-2">
              <div><label>Location</label><input className="input" value={profile.location} onChange={e => markDirtyAndSetProfile({ ...profile, location: e.target.value })} /></div>
              <div><label>Email</label><input type="email" required className="input" value={profile.email} onChange={e => markDirtyAndSetProfile({ ...profile, email: e.target.value })} /></div>
              <div><label>GitHub URL</label><input type="url" pattern="https?://.*" title="Must start with http:// or https://" className="input" value={profile.github} onChange={e => markDirtyAndSetProfile({ ...profile, github: e.target.value })} /></div>
              <div><label>LinkedIn URL</label><input type="url" pattern="https?://.*" title="Must start with http:// or https://" className="input" value={profile.linkedin} onChange={e => markDirtyAndSetProfile({ ...profile, linkedin: e.target.value })} /></div>
            </div>
            <label>Resume URL (Google Drive / PDF link)</label>
            <input type="url" pattern="https?://.*" title="Must start with http:// or https://" className="input" value={profile.resume_url || ""} onChange={e => markDirtyAndSetProfile({ ...profile, resume_url: e.target.value })} placeholder="https://drive.google.com/..." />
          </div>

          <div className="glass">
            <h3 style={{ marginBottom: 12 }}>Skill Sections (Categories)</h3>
            <div className="grid-2">
              <input className="input" placeholder="Section Name (e.g. Cybersecurity)" value={newCat} onChange={e => setNewCat(e.target.value)} />
              <input className="input" placeholder="Skills (comma separated)" value={newCatItems} onChange={e => setNewCatItems(e.target.value)} />
            </div>
            <button className="btn btn-primary" type="button" onClick={() => {
              if (!newCat.trim()) return;
              const items = newCatItems.split(",").map(s => s.trim()).filter(Boolean);
              setProfile({ ...profile, skill_groups: [...(profile.skill_groups || []), { category: newCat.trim(), items }] });
              setNewCat(""); setNewCatItems("");
            }}><Plus size={15} /> Add Skill Section</button>
            <div style={{ marginTop: 14, display: "grid", gap: 10 }}>
              {(profile.skill_groups || []).map((grp, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 12, border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, gap: 12 }}>
                  <div>
                    <strong>{grp.category}</strong>
                    <div style={{ color: "var(--muted)", fontSize: "0.84rem", marginTop: 4 }}>{grp.items?.join(", ")}</div>
                  </div>
                  <button className="btn btn-danger btn-sm" type="button" onClick={() => setProfile({ ...profile, skill_groups: profile.skill_groups.filter((_, idx) => idx !== i) })}><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </div>

          <div className="glass">
            <h3 style={{ marginBottom: 12 }}>Projects (Live Link + GitHub + Image)</h3>
            <input className="input" placeholder="Project Title" value={proj.title} onChange={e => setProj({ ...proj, title: e.target.value })} />
            <textarea className="textarea" placeholder="Short description" value={proj.description} onChange={e => setProj({ ...proj, description: e.target.value })} />
            <div className="grid-2">
              <input className="input" placeholder="Tech (comma separated)" value={proj.tech} onChange={e => setProj({ ...proj, tech: e.target.value })} />
              <input type="url" pattern="https?://.*" title="Must start with http:// or https://" className="input" placeholder="Live Demo URL (optional)" value={proj.live_url} onChange={e => setProj({ ...proj, live_url: e.target.value })} />
              <input type="url" pattern="https?://.*" title="Must start with http:// or https://" className="input" placeholder="GitHub URL (optional)" value={proj.github_url} onChange={e => setProj({ ...proj, github_url: e.target.value })} />
            </div>
            <label>Project Cover Image (optional, max 1.5 MB)</label>
            <input className="input" type="file" accept="image/*" onChange={e => readImageFile(e.target.files?.[0], (b64) => setProj(pr => ({ ...pr, image_base64: b64 })))} />
            <button className="btn btn-primary" type="button" onClick={() => {
              if (!proj.title.trim()) return;
              setProfile({
                ...profile,
                projects: [...(profile.projects || []), { ...proj, link: proj.live_url || proj.github_url, tech: proj.tech.split(",").map(t => t.trim()).filter(Boolean) }]
              });
              setProj({ title: "", description: "", tech: "", live_url: "", github_url: "", image_base64: "" });
            }}><Plus size={15} /> Add Project</button>
            <div style={{ marginTop: 14, display: "grid", gap: 10 }}>
              {(profile.projects || []).map((pr, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 10, border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10 }}>
                  <span><strong>{pr.title}</strong> {pr.image_base64 ? "??" : ""}</span>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <button className="btn btn-sm" type="button" onClick={() => {
                      const next = [...(profile.projects || [])];
                      next[i] = { ...next[i], published: next[i].published === false ? true : false };
                      setProfile({ ...profile, projects: next });
                    }}>{pr.published === false ? "Draft (Click to Publish)" : "Published"}</button>
                    <button className="btn btn-danger btn-sm" type="button" onClick={() => setProfile({ ...profile, projects: profile.projects.filter((_, idx) => idx !== i) })}><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass">
            <h3 style={{ marginBottom: 12 }}>Experience</h3>
            <div className="grid-2">
              <input className="input" placeholder="Role" value={exp.role} onChange={e => setExp({ ...exp, role: e.target.value })} />
              <input className="input" placeholder="Company" value={exp.company} onChange={e => setExp({ ...exp, company: e.target.value })} />
              <input className="input" placeholder="Period" value={exp.period} onChange={e => setExp({ ...exp, period: e.target.value })} />
            </div>
            <textarea className="textarea" placeholder="Key achievements" value={exp.details} onChange={e => setExp({ ...exp, details: e.target.value })} />
            <button className="btn btn-primary" type="button" onClick={() => {
              if (!exp.role.trim()) return;
              setProfile({ ...profile, experience: [...(profile.experience || []), exp] });
              setExp({ role: "", company: "", period: "", details: "" });
            }}><Plus size={15} /> Add Experience</button>
            <div style={{ marginTop: 14, display: "grid", gap: 10 }}>
              {(profile.experience || []).map((ex, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 10, border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10 }}>
                  <span><strong>{ex.role}</strong> @ {ex.company}</span>
                  <button className="btn btn-danger btn-sm" type="button" onClick={() => setProfile({ ...profile, experience: profile.experience.filter((_, idx) => idx !== i) })}><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </div>

          <div className="glass">
            <h3 style={{ marginBottom: 12 }}>Technical Blog &amp; Research</h3>
            <input className="input" placeholder="Article Title" value={blogPost.title} onChange={e => {
              const title = e.target.value;
              const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
              setBlogPost({ ...blogPost, title, slug });
            }} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <input className="input" placeholder="URL Slug (auto)" value={blogPost.slug} onChange={e => setBlogPost({ ...blogPost, slug: e.target.value })} />
              <input className="input" placeholder="Date (e.g. Dec 2026)" value={blogPost.date} onChange={e => setBlogPost({ ...blogPost, date: e.target.value })} />
            </div>
            <input className="input" placeholder="Short Summary" value={blogPost.summary} onChange={e => setBlogPost({ ...blogPost, summary: e.target.value })} />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 6 }}>
              {[
                { label: "B", title: "Bold", open: "<b>", close: "</b>", style: { fontWeight: 700 } },
                { label: "I", title: "Italic", open: "<i>", close: "</i>", style: { fontStyle: "italic" } },
                { label: "U", title: "Underline", open: "<u>", close: "</u>", style: { textDecoration: "underline" } },
                { label: "? List", title: "Unordered List", open: "<ul>\n  <li>", close: "</li>\n</ul>" },
                { label: "1. List", title: "Ordered List", open: "<ol>\n  <li>", close: "</li>\n</ol>" },
                { label: "Highlight", title: "Highlight Background", open: "<mark style=\"background:#00FF66;color:#05080d;padding:0 4px;border-radius:3px\">", close: "</mark>" },
                { label: "</> Copy Block", title: "Insert Copyable Code Block", open: "\n```bash\n", close: "\n```\n" },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  title={btn.title}
                  className="btn btn-sm"
                  style={{ padding: "4px 10px", fontSize: 12, ...(btn.style || {}) }}
                  onClick={() => {
                    const el = document.getElementById("blog-content-editor");
                    const val = blogPost.content || "";
                    if (!el) return;
                    const start = el.selectionStart;
                    const end = el.selectionEnd;
                    const selected = val.slice(start, end) || btn.title;
                    const next = val.slice(0, start) + btn.open + selected + btn.close + val.slice(end);
                    setBlogPost({ ...blogPost, content: next });
                  }}
                >
                  {btn.label}
                </button>
              ))}
            </div>
            <textarea id="blog-content-editor" className="input" rows={6} placeholder="Full article / write-up content ? use the toolbar above for Bold, Italic, Lists, Highlight, or Copyable Code Blocks." value={blogPost.content} onChange={e => setBlogPost({ ...blogPost, content: e.target.value })} />
            <input className="input" placeholder="Tags (comma separated, e.g. SOC, Blue Team, Nmap)" value={blogPost.tags} onChange={e => setBlogPost({ ...blogPost, tags: e.target.value })} />
            <label>Cover Image (optional, max 1.5 MB)</label>
            <input className="input" type="file" accept="image/*" onChange={e => readImageFile(e.target.files?.[0], (b64) => setBlogPost(b => ({ ...b, image_base64: b64 })))} />
            <label style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
              <input type="checkbox" checked={blogPost.published !== false} onChange={e => setBlogPost({ ...blogPost, published: e.target.checked })} />
              Publish immediately
            </label>
            <button className="btn" type="button" onClick={() => {
              if (!blogPost.title.trim()) return;
              const tags = blogPost.tags.split(",").map(t => t.trim()).filter(Boolean);
              setProfile({ ...profile, blog_posts: [...(profile.blog_posts || []), { ...blogPost, tags }] });
              setBlogPost({ slug: "", title: "", summary: "", content: "", tags: "", date: "", image_base64: "", published: true });
            }}><Plus size={15} /> Add Article</button>
            <div style={{ marginTop: 12, display: "grid", gap: 8 }}>
              {(profile.blog_posts || []).map((post, i) => (
                <div key={i} className="item-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <div>
                    <strong>{post.title}</strong>
                    <div style={{ fontSize: 12, opacity: 0.7 }}>{post.date || "No date"} ? {post.published === false ? "Draft" : "Published"}</div>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn btn-sm" type="button" onClick={() => {
                      const next = [...(profile.blog_posts || [])];
                      next[i] = { ...next[i], published: next[i].published === false ? true : false };
                      setProfile({ ...profile, blog_posts: next });
                    }}>{post.published === false ? "Publish" : "Unpublish"}</button>
                    <button className="btn btn-danger btn-sm" type="button" onClick={() => setProfile({ ...profile, blog_posts: profile.blog_posts.filter((_, idx) => idx !== i) })}><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
            <hr style={{ margin: "24px 0", opacity: 0.15 }} />
            <h3 style={{ marginBottom: 12 }}>Certifications (with Link & Image)</h3>
            <div className="grid-2">
              <input className="input" placeholder="Certificate Title" value={cert.title} onChange={e => setCert({ ...cert, title: e.target.value })} />
              <input className="input" placeholder="Issuer (e.g. PKCERT, Cisco)" value={cert.issuer} onChange={e => setCert({ ...cert, issuer: e.target.value })} />
              <input pattern="\d{4}" maxLength={4} title="Enter a 4-digit year (e.g. 2026)" className="input" placeholder="Year" value={cert.year} onChange={e => setCert({ ...cert, year: e.target.value })} />
              <input type="url" pattern="https?://.*" title="Must start with http:// or https://" className="input" placeholder="Certificate URL (optional)" value={cert.link} onChange={e => setCert({ ...cert, link: e.target.value })} />
            </div>
            <label>Certificate Image / Badge (optional, max 1.5 MB)</label>
            <input className="input" type="file" accept="image/*" onChange={e => readImageFile(e.target.files?.[0], (b64) => setCert(c => ({ ...c, image_base64: b64 })))} />
            <button className="btn btn-primary" type="button" onClick={() => {
              if (!cert.title.trim()) return;
              setProfile({ ...profile, certifications: [...(profile.certifications || []), cert] });
              setCert({ title: "", issuer: "", year: "", link: "", image_base64: "" });
            }}><Plus size={15} /> Add Certification</button>
            <div style={{ marginTop: 14, display: "grid", gap: 10 }}>
              {(profile.certifications || []).map((c, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 10, border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10 }}>
                  <span><strong>{c.title}</strong> - {c.issuer} {c.link ? "??" : ""}</span>
                  <button className="btn btn-danger btn-sm" type="button" onClick={() => setProfile({ ...profile, certifications: profile.certifications.filter((_, idx) => idx !== i) })}><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </div>

          <div className="glass">
            <h3 style={{ marginBottom: 12 }}>Education</h3>
            <div className="grid-2">
              <input className="input" placeholder="Degree" value={edu.degree} onChange={e => setEdu({ ...edu, degree: e.target.value })} />
              <input className="input" placeholder="Institution" value={edu.institution} onChange={e => setEdu({ ...edu, institution: e.target.value })} />
              <input className="input" placeholder="Period" value={edu.period} onChange={e => setEdu({ ...edu, period: e.target.value })} />
            </div>
            <textarea className="textarea" placeholder="Details (e.g. CGPA, coursework)" value={edu.details} onChange={e => setEdu({ ...edu, details: e.target.value })} />
            <button className="btn btn-primary" type="button" onClick={() => {
              if (!edu.degree.trim()) return;
              setProfile({ ...profile, education: [...(profile.education || []), edu] });
              setEdu({ degree: "", institution: "", period: "", details: "" });
            }}><Plus size={15} /> Add Education</button>
            <div style={{ marginTop: 14, display: "grid", gap: 10 }}>
              {(profile.education || []).map((ed, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 10, border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10 }}>
                  <span><strong>{ed.degree}</strong> - {ed.institution}</span>
                  <button className="btn btn-danger btn-sm" type="button" onClick={() => setProfile({ ...profile, education: profile.education.filter((_, idx) => idx !== i) })}><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          </div>
        
      <style>{`
        .toast, .admin-msg, [class*="status-banner"] {
          position: fixed !important;
          bottom: 24px !important;
          right: 24px !important;
          z-index: 9999 !important;
          max-width: 380px !important;
          padding: 13px 18px !important;
          border-radius: 12px !important;
          background: rgba(11, 14, 20, 0.96) !important;
          backdrop-filter: blur(12px) !important;
          border: 1px solid rgba(0, 255, 102, 0.35) !important;
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55) !important;
          color: #f3f4f6 !important;
          font-size: 0.88rem !important;
          font-weight: 500 !important;
        }
      `}</style>

      <style>{`
        /* Admin UI v3 ? Flat Sharp Status Bars + Mobile Fix */
        * {
          box-sizing: border-box;
        }

        /* Kill ALL curved pill / capsule shapes inside admin */
        .badge,
        .pill,
        .chip,
        .tag,
        .status-badge,
        [class*="badge"],
        [class*="pill"],
        [class*="chip"],
        span[style*="border-radius: 999"],
        span[style*="borderRadius: 999"],
        div[style*="border-radius: 999"],
        span[style*="border-radius:999"],
        div[style*="border-radius:999"] {
          border-radius: 6px !important;
          padding: 6px 10px !important;
          font-size: 0.78rem !important;
          line-height: 1.35 !important;
          letter-spacing: 0.02em !important;
          display: inline-block !important;
          max-width: 100% !important;
          word-break: break-all !important;
          white-space: normal !important;
          margin: 4px 0 !important;
        }

        /* Clean, tight status bar for API key / DB status text */
        code, pre {
          border-radius: 6px !important;
          word-break: break-all !important;
          white-space: pre-wrap !important;
        }

        /* Flat dark-HUD cards with crisp corners (no over-rounded blobs) */
        section,
        form {
          border-radius: 10px !important;
        }

        h3 {
          font-size: 1rem !important;
          font-weight: 700 !important;
          color: #f9fafb !important;
          padding-bottom: 8px !important;
          margin: 22px 0 12px !important;
          border-bottom: 1px solid rgba(0, 255, 102, 0.2) !important;
        }

        label {
          display: block !important;
          font-size: 0.76rem !important;
          font-weight: 600 !important;
          text-transform: uppercase !important;
          letter-spacing: 0.04em !important;
          color: #9ca3af !important;
          margin: 12px 0 5px !important;
        }

        /* Sharp, clean inputs */
        input[type="text"],
        input[type="email"],
        input[type="url"],
        input[type="password"],
        input[type="number"],
        input:not([type]),
        textarea,
        select {
          width: 100% !important;
          max-width: 100% !important;
          padding: 10px 12px !important;
          border-radius: 8px !important;
          border: 1px solid rgba(255, 255, 255, 0.14) !important;
          background: #080b10 !important;
          color: #f3f4f6 !important;
          font-size: 0.92rem !important;
        }

        input:focus,
        textarea:focus,
        select:focus {
          outline: none !important;
          border-color: #00ff66 !important;
          box-shadow: 0 0 0 2px rgba(0, 255, 102, 0.2) !important;
        }

        /* Clean upload box */
        input[type="file"] {
          width: 100% !important;
          padding: 10px !important;
          border-radius: 8px !important;
          border: 1px dashed rgba(0, 255, 102, 0.4) !important;
          background: rgba(0, 255, 102, 0.03) !important;
          color: #9ca3af !important;
          font-size: 0.84rem !important;
        }

        input[type="file"]::file-selector-button {
          margin-right: 10px !important;
          padding: 7px 14px !important;
          border-radius: 6px !important;
          border: 1px solid rgba(0, 255, 102, 0.5) !important;
          background: rgba(0, 255, 102, 0.12) !important;
          color: #00ff66 !important;
          font-weight: 600 !important;
          cursor: pointer !important;
        }

        button {
          min-height: 38px !important;
          border-radius: 7px !important;
          font-weight: 600 !important;
          font-size: 0.86rem !important;
          padding: 0 14px !important;
        }

        /* Real Phone Layout (<= 640px) */
        @media (max-width: 640px) {
          html, body {
            overflow-x: hidden !important;
            max-width: 100vw !important;
          }

          /* Force side-by-side flex/grid rows to stack cleanly */
          div[style*="display: flex"],
          div[style*="display:flex"],
          div[style*="grid-template-columns"] {
            flex-direction: column !important;
            align-items: stretch !important;
            grid-template-columns: 1fr !important;
            gap: 8px !important;
          }

          /* Full-width sharp status bars on mobile */
          .badge, .pill, .chip, .tag, .status-badge,
          [class*="badge"], [class*="pill"], [class*="chip"] {
            display: block !important;
            width: 100% !important;
            text-align: left !important;
          }

          button {
            width: 100% !important;
            min-height: 44px !important;
            font-size: 0.9rem !important;
          }

          input[type="text"],
          input[type="email"],
          input[type="url"],
          input[type="password"],
          input:not([type]),
          textarea,
          select {
            font-size: 16px !important;
          }

          input[type="file"]::file-selector-button {
            display: block !important;
            width: 100% !important;
            margin: 0 0 8px 0 !important;
          }
        }
      `}</style>

      <style>{`
        /* Admin Welcome & Stuck-Overlay Fix */
        @media (max-width: 640px) {
          form[class*="login"],
          div[class*="login"],
          div[class*="auth"],
          div[class*="welcome"] {
            width: 100% !important;
            max-width: 100% !important;
            min-width: 0 !important;
            min-height: auto !important;
            margin: 12px auto !important;
            padding: 18px 14px !important;
            border-radius: 8px !important;
            box-sizing: border-box !important;
          }
        }
      `}</style>
</div>
      )}
      <ToastPopup toast={toast} onClose={() => setToast(null)} />
    </motion.div>
  );
}
