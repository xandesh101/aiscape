"use client";

import { useState, useEffect } from "react";
import { wrapTitle } from "../../lib/utils";

// Match the real Constellation viewBox exactly so skeleton proportions are identical
const W = 960, H = 620, cx = W / 2, cy = H / 2, R = 245;

const STEPS = [
  { label: "Fetching article content…",             pct: 15 },
  { label: "Generating search queries…",            pct: 30 },
  { label: "Scanning market & investment signals…", pct: 45 },
  { label: "Tracing geopolitics & trade threads…",  pct: 57 },
  { label: "Mapping manufacturing dependencies…",   pct: 68 },
  { label: "Analysing silicon architecture links…", pct: 78 },
  { label: "Connecting AI deployment signals…",     pct: 88 },
  { label: "Building your constellation…",          pct: 96 },
];

const SKELETON_CATS = [
  { color: "#1a7a4a", angle: -90  },
  { color: "#c0392b", angle: -18  },
  { color: "#2471a3", angle:  54  },
  { color: "#7d3c98", angle: 126  },
  { color: "#b7770d", angle: 198  },
];

export default function CanvasLoader({ storyTitle }) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setPhase(p => Math.min(p + 1, STEPS.length - 1)), 1800);
    return () => clearInterval(t);
  }, []);

  const current    = STEPS[phase];
  const titleLines = wrapTitle(storyTitle || "");

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", background: "#faf8f4", display: "flex", flexDirection: "column" }}>

      {/* Skeleton constellation SVG */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "100%", display: "block" }}>

          {/* Orbit ring */}
          <circle cx={cx} cy={cy} r={R} fill="none" stroke="#e8e0d0" strokeWidth="1" strokeDasharray="5 9"
            style={{ animation: "skeletonPulse 1.8s ease-in-out infinite" }} />

          {/* Ghost edges */}
          {SKELETON_CATS.map(({ color, angle }, i) => {
            const rad = angle * Math.PI / 180;
            const nx = cx + R * Math.cos(rad), ny = cy + R * Math.sin(rad);
            const dx = nx - cx, dy = ny - cy, dist = Math.sqrt(dx * dx + dy * dy);
            return (
              <line key={i}
                x1={cx + (dx / dist) * 62} y1={cy + (dy / dist) * 62}
                x2={nx - (dx / dist) * 90} y2={ny - (dy / dist) * 90}
                stroke={color} strokeWidth="1.5" strokeDasharray="4 6" opacity="0.25"
                style={{ animation: `skeletonPulse 1.8s ease-in-out ${i * 0.15}s infinite` }} />
            );
          })}

          {/* Ghost node cards */}
          {SKELETON_CATS.map(({ color, angle }, i) => {
            const rad = angle * Math.PI / 180;
            const nx = cx + R * Math.cos(rad), ny = cy + R * Math.sin(rad);
            const isActive = i === (phase - 2) % 5;
            return (
              <g key={i}>
                <rect x={nx - 88} y={ny - 55} width={176} height={110} rx={10}
                  fill={isActive ? `${color}18` : "#f5f0ea"}
                  stroke={isActive ? color : "#e8e0d0"}
                  strokeWidth={isActive ? 1.5 : 1}
                  style={{ animation: `skeletonPulse 1.8s ease-in-out ${i * 0.2}s infinite` }} />
                {/* Skeleton label bar */}
                <rect x={nx - 44} y={ny - 20} width={88} height={8} rx={4}
                  fill={isActive ? `${color}40` : "#e8e0d0"}
                  style={{ animation: `skeletonPulse 1.8s ease-in-out ${i * 0.2 + 0.1}s infinite` }} />
                {/* Skeleton pill */}
                <rect x={nx - 30} y={ny - 4} width={60} height={14} rx={7}
                  fill={isActive ? `${color}28` : "#ede8e0"}
                  style={{ animation: `skeletonPulse 1.8s ease-in-out ${i * 0.2 + 0.2}s infinite` }} />
              </g>
            );
          })}

          {/* Center node */}
          <circle cx={cx} cy={cy} r={58} fill="#fdf6e3" stroke="#c17f24" strokeWidth="2"
            style={{ animation: "skeletonPulse 1.8s ease-in-out infinite" }} />
          <text x={cx} y={cy - 14} textAnchor="middle"
            fontSize="9.5" fill="#c17f24" fontFamily="'DM Sans', sans-serif" fontWeight="700" letterSpacing="1.5">
            ORIGIN STORY
          </text>
          {titleLines.map((line, li) => (
            <text key={li} x={cx} y={cy + 2 + li * 13}
              textAnchor="middle" fontSize="10" fill="#1a1a1a"
              fontFamily="Georgia, serif" fontWeight="bold">{line}</text>
          ))}
        </svg>
      </div>

      {/* Progress bar + status — larger and more prominent */}
      <div style={{ padding: "20px 40px 28px", background: "#faf8f4", borderTop: "1px solid #ede8e0" }}>

        {/* Step label + percentage */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{
              width: "8px", height: "8px", borderRadius: "50%",
              background: "#c17f24", flexShrink: 0,
              animation: "pulse 1.2s infinite",
            }} />
            <span key={phase} style={{
              fontSize: "13px", color: "#6b5c45",
              fontFamily: "Georgia, serif", fontStyle: "italic",
              animation: "fadeIn 0.4s ease",
            }}>
              {current.label}
            </span>
          </div>
          <span style={{
            fontSize: "13px", fontWeight: 700, color: "#c17f24",
            fontFamily: "'DM Sans', sans-serif",
          }}>
            {current.pct}%
          </span>
        </div>

        {/* Progress track */}
        <div style={{ height: "5px", background: "#e8e0d0", borderRadius: "3px", overflow: "hidden" }}>
          <div style={{
            height: "100%", borderRadius: "3px",
            background: "linear-gradient(90deg, #c17f24, #e8a93a)",
            width: `${current.pct}%`,
            transition: "width 1.6s ease",
            boxShadow: "0 0 8px rgba(193,127,36,0.4)",
          }} />
        </div>

        {/* Sub-label */}
        <div style={{
          marginTop: "8px",
          fontSize: "11px", color: "#b0a090",
          fontFamily: "'DM Sans', sans-serif",
        }}>
          This usually takes 15–20 seconds. Claude is reading the articles.
        </div>
      </div>
    </div>
  );
}