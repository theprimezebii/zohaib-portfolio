import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const NAME_LETTERS = "ZOHAIB MADNI".split("");

export default function IntroLoader({ onDone }) {
  const startedRef = useRef(false);
  const [visible, setVisible] = useState(true);
  const [isFast] = useState(() => {
    try {
      return sessionStorage.getItem("pf_intro_seen") === "1";
    } catch {
      return false;
    }
  });
  const [pct, setPct] = useState(0);

  const durationMs = isFast ? 750 : 2200;

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    try {
      sessionStorage.setItem("pf_intro_seen", "1");
    } catch {}

    const start = performance.now();
    let rafId = null;

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / durationMs);
      setPct(Math.round(progress * 100));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setVisible(false);
          setTimeout(() => onDone?.(), 350);
        }, 120);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [durationMs, onDone]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="intro-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.35, ease: "easeInOut" }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            background:
              "radial-gradient(circle at 50% 44%, color-mix(in srgb, var(--accent, #00ff66) 11%, var(--bg, #050505)) 0%, var(--bg, #050505) 68%)",
            color: "var(--text, #e6edf3)",
            overflow: "hidden",
            fontFamily: "inherit",
          }}
        >
          {/* Animated cyber grid */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage:
                "linear-gradient(color-mix(in srgb, var(--accent, #00ff66) 7%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--accent, #00ff66) 7%, transparent) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
              maskImage: "radial-gradient(circle at center, black 30%, transparent 76%)",
              WebkitMaskImage: "radial-gradient(circle at center, black 30%, transparent 76%)",
              pointerEvents: "none",
            }}
          />

          {/* Orbital emblem */}
          <div
            style={{
              position: "relative",
              width: isFast ? 72 : 108,
              height: isFast ? 72 : 108,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: isFast ? 18 : 26,
            }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                border: "2px solid color-mix(in srgb, var(--accent, #00ff66) 18%, transparent)",
                borderTopColor: "var(--accent, #00ff66)",
                boxShadow: "0 0 24px color-mix(in srgb, var(--accent, #00ff66) 32%, transparent)",
              }}
            />
            {!isFast && (
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ repeat: Infinity, duration: 5.5, ease: "linear" }}
                style={{
                  position: "absolute",
                  inset: 12,
                  borderRadius: "50%",
                  border: "1.5px dashed color-mix(in srgb, var(--accent, #00ff66) 45%, transparent)",
                }}
              />
            )}
            <span
              style={{
                fontWeight: 800,
                fontSize: isFast ? 19 : 25,
                letterSpacing: "0.14em",
                color: "var(--accent, #00ff66)",
                textShadow: "0 0 18px color-mix(in srgb, var(--accent, #00ff66) 65%, transparent)",
              }}
            >
              ZM
            </span>
          </div>

          {/* Letter-by-letter brand title */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.1em" }}>
            {NAME_LETTERS.map((ch, i) => (
              <motion.span
                key={`${ch}-${i}`}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.3, delay: isFast ? 0 : i * 0.035 }}
                style={{
                  display: "inline-block",
                  fontSize: isFast ? "1.15rem" : "1.55rem",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  color: "var(--text, #f3f4f6)",
                  minWidth: ch === " " ? "0.45em" : undefined,
                }}
              >
                {ch}
              </motion.span>
            ))}
          </div>

          {/* Smooth 0% -> 100% progress bar (single monotonic sweep) */}
          <div
            style={{
              width: isFast ? 200 : 280,
              height: 4,
              borderRadius: 999,
              background: "color-mix(in srgb, var(--text, #ffffff) 10%, transparent)",
              overflow: "hidden",
              marginTop: isFast ? 18 : 26,
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: "100%",
                borderRadius: 999,
                background: "var(--accent, #00ff66)",
                boxShadow: "0 0 14px color-mix(in srgb, var(--accent, #00ff66) 70%, transparent)",
              }}
            />
          </div>

          <div
            style={{
              width: isFast ? 200 : 280,
              display: "flex",
              justifyContent: "space-between",
              marginTop: 10,
              fontSize: "0.72rem",
              letterSpacing: "0.14em",
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              color: "var(--muted, #9ca3af)",
            }}
          >
            <span>{pct < 35 ? (isFast ? "LOADING" : "INITIALIZING") : pct < 75 ? (isFast ? "ALMOST READY" : "LOADING") : "WELCOME"}</span>
            <span style={{ color: "var(--accent, #00ff66)", fontWeight: 700 }}>{pct}%</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
