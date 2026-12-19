import React from "react";

const cardStyle = {
  background: "rgba(15, 23, 42, 0.6)",
  border: "1px solid rgba(148, 163, 184, 0.12)",
  borderRadius: 18,
  padding: 20,
};

function SectionHeader({ width = 180 }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div className="skeleton-block" style={{ width, height: 28, borderRadius: 8, marginBottom: 8 }} />
      <div className="skeleton-block" style={{ width: Math.min(width + 120, 320), height: 14, borderRadius: 6 }} />
    </div>
  );
}

export default function PortfolioSkeleton() {
  return (
    <div>
      {/* About / Hero Skeleton */}
      <section className="hero hero-pro">
        <div className="hero-pro-copy" style={{ width: "100%" }}>
          <div className="skeleton-block" style={{ width: 150, height: 26, borderRadius: 6, marginBottom: 18 }} />
          <div className="skeleton-block" style={{ width: "76%", height: 54, borderRadius: 10, marginBottom: 14 }} />
          <div className="skeleton-block" style={{ width: "88%", height: 22, borderRadius: 8, marginBottom: 12 }} />
          <div className="skeleton-block" style={{ width: "92%", height: 15, borderRadius: 6, marginBottom: 8 }} />
          <div className="skeleton-block" style={{ width: "74%", height: 15, borderRadius: 6, marginBottom: 26 }} />

          <div className="hero-pro-actions" style={{ width: "100%" }}>
            {[115, 105, 110, 120].map((w, i) => (
              <div key={i} className="skeleton-block" style={{ width: w, height: 40, borderRadius: 12 }} />
            ))}
          </div>

          <div className="skeleton-block" style={{ width: "100%", maxWidth: 460, height: 74, borderRadius: 16 }} />
        </div>

        <div className="hero-pro-media">
          <div className="skeleton-block" style={{ width: 270, height: 320, borderRadius: 24 }} />
        </div>
      </section>

      {/* Services Skeleton */}
      <section className="section">
        <SectionHeader width={160} />
        <div className="grid">
          {[1, 2, 3].map((n) => (
            <div key={n} style={cardStyle}>
              <div className="skeleton-block" style={{ width: 42, height: 42, borderRadius: 12, marginBottom: 14 }} />
              <div className="skeleton-block" style={{ width: "60%", height: 20, borderRadius: 6, marginBottom: 10 }} />
              <div className="skeleton-block" style={{ width: "94%", height: 13, borderRadius: 6, marginBottom: 6 }} />
              <div className="skeleton-block" style={{ width: "78%", height: 13, borderRadius: 6 }} />
            </div>
          ))}
        </div>
      </section>

      {/* Skills Skeleton */}
      <section className="section">
        <SectionHeader width={140} />
        <div className="grid-2">
          {[1, 2].map((n) => (
            <div key={n} style={cardStyle}>
              <div className="skeleton-block" style={{ width: "45%", height: 20, borderRadius: 6, marginBottom: 14 }} />
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {[72, 92, 68, 84, 78, 96].map((w, i) => (
                  <div key={i} className="skeleton-block" style={{ width: w, height: 32, borderRadius: 10 }} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Projects Skeleton */}
      <section className="section">
        <SectionHeader width={170} />
        <div className="grid">
          {[1, 2, 3].map((n) => (
            <div key={n} style={cardStyle}>
              <div className="skeleton-block" style={{ width: "100%", aspectRatio: "16 / 9", borderRadius: 12, marginBottom: 14 }} />
              <div className="skeleton-block" style={{ width: "65%", height: 22, borderRadius: 6, marginBottom: 10 }} />
              <div className="skeleton-block" style={{ width: "95%", height: 14, borderRadius: 6, marginBottom: 6 }} />
              <div className="skeleton-block" style={{ width: "80%", height: 14, borderRadius: 6, marginBottom: 14 }} />
              <div style={{ display: "flex", gap: 8 }}>
                <div className="skeleton-block" style={{ width: 64, height: 24, borderRadius: 999 }} />
                <div className="skeleton-block" style={{ width: 72, height: 24, borderRadius: 999 }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Experience Skeleton */}
      <section className="section">
        <SectionHeader width={190} />
        <div className="exp-list">
          {[1, 2].map((n) => (
            <div key={n} style={{ ...cardStyle, display: "grid", gridTemplateColumns: "52px 1fr", gap: 16 }}>
              <div className="skeleton-block" style={{ width: 48, height: 48, borderRadius: 12 }} />
              <div>
                <div className="skeleton-block" style={{ width: "52%", height: 20, borderRadius: 6, marginBottom: 8 }} />
                <div className="skeleton-block" style={{ width: "36%", height: 14, borderRadius: 6, marginBottom: 12 }} />
                <div className="skeleton-block" style={{ width: "92%", height: 13, borderRadius: 6, marginBottom: 6 }} />
                <div className="skeleton-block" style={{ width: "76%", height: 13, borderRadius: 6 }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Certifications Skeleton */}
      <section className="section">
        <SectionHeader width={210} />
        <div className="grid-certs">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} style={cardStyle}>
              <div className="skeleton-block" style={{ width: "100%", aspectRatio: "4 / 3", borderRadius: 10, marginBottom: 12 }} />
              <div className="skeleton-block" style={{ width: "80%", height: 16, borderRadius: 6, marginBottom: 8 }} />
              <div className="skeleton-block" style={{ width: "55%", height: 13, borderRadius: 6 }} />
            </div>
          ))}
        </div>
      </section>

      {/* Education Skeleton */}
      <section className="section">
        <SectionHeader width={170} />
        <div className="grid-2">
          {[1, 2].map((n) => (
            <div key={n} style={cardStyle}>
              <div className="skeleton-block" style={{ width: "68%", height: 20, borderRadius: 6, marginBottom: 8 }} />
              <div className="skeleton-block" style={{ width: "50%", height: 14, borderRadius: 6, marginBottom: 10 }} />
              <div className="skeleton-block" style={{ width: "32%", height: 22, borderRadius: 999 }} />
            </div>
          ))}
        </div>
      </section>
      {/* Contact Skeleton (single column matching live form) */}
      <section className="section">
        <SectionHeader width={160} />
        <div style={{ ...cardStyle, maxWidth: 680, margin: "0 auto" }}>
          <div className="skeleton-block" style={{ width: "100%", height: 42, borderRadius: 10, marginBottom: 14 }} />
          <div className="skeleton-block" style={{ width: "100%", height: 42, borderRadius: 10, marginBottom: 14 }} />
          <div className="skeleton-block" style={{ width: "100%", height: 42, borderRadius: 10, marginBottom: 14 }} />
          <div className="skeleton-block" style={{ width: "100%", height: 110, borderRadius: 10, marginBottom: 16 }} />
          <div className="skeleton-block" style={{ width: 160, height: 42, borderRadius: 10 }} />
        </div>
      </section>
    </div>
  );
}
