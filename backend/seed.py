import os
import base64
from datetime import datetime, timezone
try:
    from db import get_db
except ImportError:
    try:
        from db import get_db
    except ImportError:
        from backend.db import get_db
try:
    from auth import hash_password
except ImportError:
    try:
        from auth import hash_password
    except ImportError:
        from backend.auth import hash_password

import html
def make_svg(title, subtitle, c1, c2):
    return ""  # Use clean React fallback card

def _unused_svg(title, subtitle, c1, c2):
    title, subtitle = html.escape(title), html.escape(subtitle)
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
  <defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="{c1}"/><stop offset="100%" stop-color="{c2}"/></linearGradient></defs>
  <rect width="800" height="450" fill="url(#g)"/>
  <circle cx="680" cy="90" r="140" fill="rgba(255,255,255,0.08)"/>
  <circle cx="120" cy="380" r="110" fill="rgba(255,255,255,0.06)"/>
  <text x="52" y="210" font-family="Arial, sans-serif" font-size="38" font-weight="700" fill="#f8fafc">{title}</text>
  <text x="52" y="258" font-family="Arial, sans-serif" font-size="22" fill="rgba(248,250,252,0.82)">{subtitle}</text>
</svg>"""
    return "data:image/svg+xml;base64," + base64.b64encode(svg.encode("utf-8")).decode("ascii")

def make_avatar(initials):
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 480 480">
  <defs><linearGradient id="ag" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#0ea5e9"/><stop offset="50%" stop-color="#6366f1"/><stop offset="100%" stop-color="#10b981"/></linearGradient></defs>
  <rect width="480" height="480" rx="64" fill="url(#ag)"/>
  <circle cx="240" cy="185" r="78" fill="rgba(15,23,42,0.35)"/>
  <path d="M110 410 C110 315 370 315 370 410" fill="rgba(15,23,42,0.35)"/>
  <text x="240" y="210" text-anchor="middle" font-family="Arial, sans-serif" font-size="72" font-weight="700" fill="#ffffff">{initials}</text>
</svg>"""
    return "data:image/svg+xml;base64," + base64.b64encode(svg.encode("utf-8")).decode("ascii")

def seed_zohaib():
    db = get_db()
    username = "zohaib"
    password = os.environ.get("ZOHAIB_ADMIN_PASS", "ChangeMe123!")

    profile = {
        "full_name": "Zohaib Madni",
        "tagline": "4th-Year BS Software Engineering | Cybersecurity, SOC & AI/ML Builder",
        "bio": "Software Engineering student at UIIT, PMAS-Arid Agriculture University, Rawalpindi (CGPA 3.51). Hands-on experience in IT Support, LAN networking, vulnerability assessment, Nmap reconnaissance, and building AI-driven security and desktop automation platforms.",
        "location": "Rawalpindi, Pakistan",
        "email": "theprimezebii@gmail.com",
        "github": "https://github.com/theprimezebii",
        "linkedin": "https://linkedin.com/in/",
        "resume_url": "",
        "assistant_name": "ZOLF",
        "assistant_greeting": "Hey! Ask me about skills, projects, experience, certifications, or how to get in touch.",
        "avatar_base64": make_avatar("ZM"),
        "skills": [],
        "skill_groups": [
            {
                "category": "Cybersecurity & VAPT",
                "items": ["Nmap", "Burp Suite", "OpenVAS / GVM", "Nessus Essentials", "Wireshark / Tshark", "Tcpdump", "John the Ripper", "Metasploit"]
            },
            {
                "category": "IT Support & Networking",
                "items": ["LAN Cabling", "Hardware & Printer Troubleshooting", "IT Asset Inventory", "ZKTeco Attendance Systems", "CCTV Support", "Tailscale VPN"]
            },
            {
                "category": "Development & AI/ML",
                "items": ["Python 3.13", "FastAPI", "Flask", "React + Vite", "Electron", "Java & XML", "Firebase", "Ollama / Local LLMs"]
            },
            {
                "category": "Platforms & Tools",
                "items": ["Kali Linux", "Windows 11", "VMware Workstation", "MongoDB Atlas", "PowerShell", "Git & GitHub", "VS Code"]
            }
        ],
        "projects": [
            {
                "title": "GuardLoop (FYP - teamzerovanta)",
                "description": "AI-based red-team agent for MAPTA-driven vulnerability assessment with React/Vite frontend, ChromaDB, and MITRE ATT&CK RAG playbooks.",
                "tech": ["React", "Vite", "Python", "ChromaDB"],
                "live_url": "https://teamzerovanta.github.io/GuardLoop/",
                "github_url": "https://github.com/teamzerovanta",
                "link": "https://teamzerovanta.github.io/GuardLoop/",
                "image_base64": make_svg("GuardLoop", "AI Red-Team Agent & RAG", "#0f172a", "#0284c7")
            },
            {
                "title": "CyberSaathi",
                "description": "Offline, bilingual (English & Urdu) heuristic digital safety prototype with dashboard, suspicious URL checker, and phishing analyzer.",
                "tech": ["HTML/CSS/JS", "Heuristics", "Bilingual"],
                "live_url": "https://theprimezebii.github.io/CyberSaathi/",
                "github_url": "https://github.com/theprimezebii/CyberSaathi",
                "link": "https://theprimezebii.github.io/CyberSaathi/",
                "image_base64": make_svg("CyberSaathi", "Bilingual Digital Safety MVP", "#064e3b", "#0ea5e9")
            },
            {
                "title": "EZO Desktop AI Assistant",
                "description": "Neural HUD console and desktop AI assistant built with FastAPI, React/TypeScript, and Electron with native app launching and telemetry.",
                "tech": ["FastAPI", "React", "Electron"],
                "live_url": "",
                "github_url": "https://github.com/theprimezebii",
                "link": "https://github.com/theprimezebii",
                "image_base64": make_svg("EZO Assistant", "Neural HUD Desktop Console", "#1e1b4b", "#4f46e5")
            },
            {
                "title": "ANYWHERE Remote Control",
                "description": "Standalone Python web remote-control server providing keyboard, trackpad, and power/Wake-on-LAN management over Tailscale VPN.",
                "tech": ["Python", "Web", "Tailscale"],
                "live_url": "",
                "github_url": "https://github.com/theprimezebii",
                "link": "https://github.com/theprimezebii",
                "image_base64": make_svg("ANYWHERE", "Tailscale Remote Control", "#172554", "#0891b2")
            },
            {
                "title": "ZOYA Web System Assistant",
                "description": "Flask-based web system assistant integrated with Groq LLM API and X11 desktop automation.",
                "tech": ["Python", "Flask", "Groq API"],
                "live_url": "",
                "github_url": "https://github.com/theprimezebii",
                "link": "https://github.com/theprimezebii",
                "image_base64": make_svg("ZOYA AI", "Flask + Groq Automation", "#3b0764", "#6366f1")
            },
            {
                "title": "Urdu News Reader Android App",
                "description": "Native Java and XML Android application with Firebase authentication built for Mobile Application Development.",
                "tech": ["Java", "XML", "Firebase"],
                "live_url": "",
                "github_url": "https://github.com/theprimezebii",
                "link": "https://github.com/theprimezebii",
                "image_base64": make_svg("Urdu News App", "Java + XML + Firebase", "#14532d", "#0284c7")
            }
        ],
        "experience": [
            {
                "role": "IT Support & Networking Intern",
                "company": "MGC Developments",
                "period": "Oct 2026 - Nov 2026",
                "details": "Handled hardware, software, laptop and printer troubleshooting, IT asset inventory and documentation, LAN cabling, internet connectivity, ZKTeco attendance systems, and CCTV support."
            },
            {
                "role": "Event Management Volunteer",
                "company": "AI Hackathon 2026 (Alkhidmat / Bano Qabil / Alibaba Cloud)",
                "period": "Oct 2026",
                "details": "Coordinated logistics and participant support during the AI Hackathon 2026 technical event."
            },
            {
                "role": "Cybersecurity Intern",
                "company": "DevelopersHub",
                "period": "Apr 2025 - Jul 2025",
                "details": "Focused on Nmap reconnaissance, port scanning, service enumeration, and vulnerability assessment fundamentals."
            }
        ],
        "certifications": [
            {
                "title": "Endpoint Protection Training",
                "issuer": "PKCERT",
                "year": "2026",
                "link": "",
                "image_base64": make_svg("PKCERT", "Endpoint Protection", "#0f172a", "#059669")
            },
            {
                "title": "Cybersecurity Bootcamp",
                "issuer": "Pakistan Software Export Board (PSEB)",
                "year": "2026",
                "link": "",
                "image_base64": make_svg("PSEB", "Cybersecurity Bootcamp", "#1e293b", "#2563eb")
            },
            {
                "title": "Ethical Hacking & IoT Training",
                "issuer": "Cisco Networking Academy",
                "year": "2026",
                "link": "",
                "image_base64": make_svg("Cisco NetAcad", "Ethical Hacking & IoT", "#0c4a6e", "#0284c7")
            },
            {
                "title": "Network Technician Career Path",
                "issuer": "Cisco Networking Academy",
                "year": "2026",
                "link": "",
                "image_base64": make_svg("Cisco NetAcad", "Network Technician Path", "#1e1b4b", "#0891b2")
            }
        ],
        "education": [
            {
                "degree": "BS Software Engineering (4th Year)",
                "institution": "UIIT, PMAS-Arid Agriculture University, Rawalpindi",
                "period": "2023 - Present",
                "details": "CGPA: 3.51. Focused on Software Engineering, Cybersecurity, Networking, and AI/ML applications."
            },
            {
                "degree": "FSc Pre-Engineering",
                "institution": "Govt Higher Secondary School Shaher Sultan",
                "period": "Completed",
                "details": "Pre-Engineering foundation in Mathematics, Physics, and Computer Science."
            }
        ]
    }

    existing = db["portfolios"].find_one({"username": username})
    if existing:
        db["portfolios"].update_one(
            {"username": username},
            {"$set": {"profile": profile, "password_hash": hash_password(password), "updated_at": datetime.now(timezone.utc).isoformat()}}
        )
        print(f"Updated profile for @{username} with categorized skills, LinkedIn, Resume, Live/GitHub links, and preview images.")
    else:
        db["portfolios"].insert_one({
            "username": username,
            "password_hash": hash_password(password),
            "profile": profile,
            "updated_at": datetime.now(timezone.utc).isoformat()
        })
        print(f"Created @{username}.")

if __name__ == "__main__":
    seed_zohaib()
