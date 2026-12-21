import React, { useState, useEffect } from "react";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { useApiController } from "./api.js";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import PortfolioView from "./components/PortfolioView.jsx";
import AdminPanel from "./components/AdminPanel.jsx";
import BlogView from "./components/BlogView.jsx";
import IntroLoader from "./components/IntroLoader.jsx";

export default function App() {
  const [route, setRoute] = useState(window.location.hash || "#/");
  const [activePortfolio, setActivePortfolio] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("pf_token") || "");
  const [meUser, setMeUser] = useState(localStorage.getItem("pf_user") || "");
  const [profile, setProfile] = useState({
    full_name: "", tagline: "", bio: "", location: "", email: "",
    github: "", linkedin: "", avatar_base64: "", skills: [],
    projects: [], experience: [], certifications: [], education: []
  });
  const [loading, setLoading] = useState(true);
  const [showIntro, setShowIntro] = useState(true);
  const [err, setErr] = useState("");
  const { request, cancel } = useApiController();

  useEffect(() => {
    const onHash = () => setRoute(window.location.hash || "#/");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (route === "#/" || route === "" || route === "#/blog" || route.startsWith("#/u/")) {
      const target = route.startsWith("#/u/") ? `/portfolio/${route.replace("#/u/", "").trim()}` : "/primary";
      setLoading(true);
      setErr("");
      request(target)
        .then(d => setActivePortfolio(d))
        .catch(e => { if (e.name !== "AbortError") setErr(e.message); })
        .finally(() => setLoading(false));
    }
  }, [route]);

  return (
    <>
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
      {showIntro && <IntroLoader onDone={() => setShowIntro(false)} />}
    </AnimatePresence>
    </MotionConfig>
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Navbar name={activePortfolio?.profile?.full_name || "Zohaib Madni"} email={activePortfolio?.profile?.email || "theprimezebii@gmail.com"} />
      <main className="container" style={{ flex: 1, width: "100%" }}>
        <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
          {(route === "#/" || route === "" || route.startsWith("#/u/")) && (
            <PortfolioView activePortfolio={activePortfolio} loading={loading} err={err} />
          )}
          {route === "#/blog" && (
            <BlogView activePortfolio={activePortfolio} onBack={() => { window.location.hash = "#/"; }} />
          )}
          {route === "#/admin" && (
            <AdminPanel
              token={token} setToken={setToken}
              meUser={meUser} setMeUser={setMeUser}
              profile={profile} setProfile={setProfile}
              request={request} cancel={cancel}
            />
          )}
        </AnimatePresence>
    </MotionConfig>
      </main>
      <Footer profile={activePortfolio?.profile} />
    </div>
    </>
  );
}
