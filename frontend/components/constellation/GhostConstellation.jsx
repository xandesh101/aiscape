"use client";

import { CATEGORY_STYLES } from "../../lib/constants";
import { wrapTitle } from "../../lib/utils";

const W = 960, H = 620, cx = W / 2, cy = H / 2, R = 245;

const GHOST_CATEGORIES = [
  { key: "market_investment",    label: "Market & Investment",    ...CATEGORY_STYLES.market_investment },
  { key: "geopolitics_trade",    label: "Geopolitics & Trade",    ...CATEGORY_STYLES.geopolitics_trade },
  { key: "manufacturing_supply", label: "Manufacturing & Supply", ...CATEGORY_STYLES.manufacturing_supply },
  { key: "silicon_architecture", label: "Silicon & Architecture", ...CATEGORY_STYLES.silicon_architecture },
  { key: "ai_deployment",        label: "AI Models & Deployment", ...CATEGORY_STYLES.ai_deployment },
];

export default function GhostConstellation({ topStory }) {
  const positions = GHOST_CATEGORIES.map((_, i) => {
    const angle = (2 * Math.PI * i) / GHOST_CATEGORIES.length - Math.PI / 2;
    return { x: cx + R * Math.cos(angle), y: cy + R * Math.sin(angle) };
  });

  const titleLines = wrapTitle(topStory?.title || "");

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>

      {/* Blurred, desaturated ghost SVG */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: "100%", height: "100%", display: "block", filter: "blur(1.5px)", opacity: 0.28 }}
      >
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="#c8bfb0" strokeWidth="1" strokeDasharray="5 9" />

        {/* Ghost edges */}
        {positions.map((pos, i) => {
          const dx = pos.x - cx, dy = pos.y - cy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          return (
            <line key={i}
              x1={cx + (dx / dist) * 50} y1={cy + (dy / dist) * 50}
              x2={pos.x - (dx / dist) * 88} y2={pos.y - (dy / dist) * 88}
              stroke={GHOST_CATEGORIES[i].color} strokeWidth="1.5" strokeDasharray="4 6" opacity="0.6" />
          );
        })}

        {/* Ghost outer node cards */}
        {positions.map((pos, i) => {
          const cat = GHOST_CATEGORIES[i];
          return (
            <g key={i}>
              <rect x={pos.x - 88} y={pos.y - 55} width={176} height={110} rx={10}
                fill={cat.bg} stroke={cat.border} strokeWidth="1.5" />
              <text x={pos.x} y={pos.y - 22} textAnchor="middle" fontSize="18" fontFamily="sans-serif">{cat.emoji}</text>
              <text x={pos.x} y={pos.y + 2} textAnchor="middle"
                fontSize="10.5" fill={cat.color} fontFamily="'DM Sans', sans-serif" fontWeight="700" letterSpacing="0.8">
                {cat.label.toUpperCase()}
              </text>
              <text x={pos.x} y={pos.y + 18} textAnchor="middle"
                fontSize="9.5" fill={cat.color} fontFamily="'DM Sans', sans-serif" fontWeight="600" opacity="0.5">
                — articles —
              </text>
            </g>
          );
        })}

        {/* Ghost center node */}
        <circle cx={cx} cy={cy} r={58} fill="#fdf6e3" stroke="#c17f24" strokeWidth="2" />
        <text x={cx} y={cy - 28} textAnchor="middle" fontSize="9.5" fill="#c17f24"
          fontFamily="'DM Sans', sans-serif" fontWeight="700" letterSpacing="1.5">
          ORIGIN STORY
        </text>
        {titleLines.map((line, li) => (
          <text key={li} x={cx} y={cy - 10 + li * 13}
            textAnchor="middle" fontSize="10" fill="#1a1a1a"
            fontFamily="Georgia, serif" fontWeight="bold">{line}</text>
        ))}
      </svg>

      {/* CTA overlay */}
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        gap: "16px", pointerEvents: "none",
      }}>
        <div style={{
          width: "56px", height: "56px", borderRadius: "50%",
          border: "2px solid #c17f24",
          animation: "ringPulse 2s ease-out infinite",
          opacity: 0,
        }} />
        <div style={{ marginTop: "-8px", textAlign: "center" }}>
          <div style={{
            fontSize: "15px", fontFamily: "Georgia, serif", fontStyle: "italic",
            color: "#3d2f1e", lineHeight: "1.7", marginBottom: "8px",
          }}>
            One headline. Five dimensions. The full picture.
          </div>
          <div style={{
            fontSize: "11px", color: "#7a6a58", fontFamily: "'DM Sans', sans-serif",
            textTransform: "uppercase", letterSpacing: "1.5px", fontWeight: 600,
          }}>
            ← Select a story to reveal the full picture
          </div>
        </div>
      </div>
    </div>
  );
}
