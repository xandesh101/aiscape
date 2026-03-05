"use client";

import { useState, useEffect } from "react";

const MESSAGES = [
  "Scanning 53 global sources across semiconductor and AI coverage…",
  "Filtering by relevance across all five dimensions…",
  "Ranking by recency and analytical weight…",
  "Curating your intelligence briefing…",
];

export default function FullPageLoader() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setPhase(p => (p + 1) % MESSAGES.length), 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{
      position: "fixed", inset: 0,
      background: "#faf8f4",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      gap: "32px", zIndex: 100,
    }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: "32px", fontWeight: 900, letterSpacing: "-1px", fontFamily: "'DM Sans', sans-serif" }}>
          AI<span style={{ color: "#c17f24" }}>SCAPE</span>
        </div>
        <div style={{ fontSize: "13px", color: "#bbb", marginTop: "6px", fontStyle: "italic", fontFamily: "Georgia, serif" }}>
          The full story behind every AI headline
        </div>
      </div>

      <div style={{ position: "relative", width: "80px", height: "80px" }}>
        <svg viewBox="0 0 80 80" style={{ width: "80px", height: "80px" }}>
          <circle cx="40" cy="40" r="30" fill="none" stroke="#ece5da" strokeWidth="1.5" strokeDasharray="6 8" />
          <circle cx="40" cy="40" r="6"  fill="#fdf6e3" stroke="#c17f24" strokeWidth="2" />
          {[["#c17f24","0"],["#1a7a4a","120"],["#2471a3","240"]].map(([fill, from], i) => (
            <circle key={i} cx="40" cy="10" r={i === 0 ? 3.5 : 2} fill={fill} opacity={i === 0 ? 1 : 0.7}>
              <animateTransform attributeName="transform" type="rotate"
                from={`${from} 40 40`} to={`${+from + 360} 40 40`} dur="2.4s" repeatCount="indefinite" />
            </circle>
          ))}
        </svg>
      </div>

      <div style={{ textAlign: "center", maxWidth: "340px" }}>
        <div key={phase} style={{
          fontSize: "12px", color: "#888", lineHeight: "1.8",
          fontFamily: "Georgia, serif", fontStyle: "italic",
          animation: "fadeIn 0.4s ease",
        }}>
          {MESSAGES[phase]}
        </div>
      </div>
    </div>
  );
}
