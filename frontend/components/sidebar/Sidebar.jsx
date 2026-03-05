"use client";

import { getStoryBadge } from "../../lib/utils";

// ── Mini constellation SVG in the header ───────────────────────────────────────
function MiniConstellation() {
  const dots = [
    { angle: -90,  color: "#1a7a4a" },
    { angle: -18,  color: "#c0392b" },
    { angle:  54,  color: "#2471a3" },
    { angle: 126,  color: "#7d3c98" },
    { angle: 198,  color: "#b7770d" },
  ];
  return (
    <svg width="58" height="58" viewBox="0 0 58 58" style={{ flexShrink: 0, opacity: 0.82 }}>
      <circle cx="29" cy="29" r="20" fill="none" stroke="#e8e0d0" strokeWidth="1" strokeDasharray="3 5" />
      <circle cx="29" cy="29" r="5.5" fill="#fdf6e3" stroke="#c17f24" strokeWidth="1.5" />
      {dots.map(({ angle, color }, i) => {
        const rad  = (angle * Math.PI) / 180;
        const x    = 29 + 20 * Math.cos(rad);
        const y    = 29 + 20 * Math.sin(rad);
        const dx   = x - 29, dy = y - 29;
        const dist = Math.sqrt(dx * dx + dy * dy);
        return (
          <g key={i}>
            <line
              x1={29 + (dx / dist) * 6} y1={29 + (dy / dist) * 6}
              x2={x  - (dx / dist) * 5} y2={y  - (dy / dist) * 5}
              stroke={color} strokeWidth="0.8" strokeDasharray="2 3" opacity="0.5" />
            <circle cx={x} cy={y} r="4" fill={color} opacity="0.85" />
          </g>
        );
      })}
    </svg>
  );
}

// ── Individual story card ──────────────────────────────────────────────────────
function StoryCard({ story, index, isSelected, onClick }) {
  const badge   = getStoryBadge(story.title, story.summary);
  const isSel   = isSelected;
  const pubDate = story.published_at
    ? new Date(story.published_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : "";

  const relevanceScore = story.relevance_score || 0;
  const barFill        = Math.round(Math.min(relevanceScore * 140, 100));

  return (
    <div
      onClick={() => onClick(story)}
      style={{
        borderBottom: "1px solid #f5efe6",
        cursor: "pointer",
        background: isSel ? "#fffdf8" : "white",
        borderLeft: isSel ? "3px solid #c17f24" : "3px solid transparent",
        transition: "all 0.12s ease",
      }}
      onMouseEnter={e => { if (!isSel) e.currentTarget.style.background = "#fdf9f3"; }}
      onMouseLeave={e => { if (!isSel) e.currentTarget.style.background = "white"; }}
    >
      {/* Top row: number + badge + date */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px 0", gap: "6px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <span style={{ fontSize: "11px", fontWeight: 800, color: isSel ? "#c17f24" : "#bbb", fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.5px", flexShrink: 0, transition: "color 0.12s" }}>
            {String(index + 1).padStart(2, "0")}
          </span>
          {badge && (
            <span style={{ fontSize: "10px", fontWeight: 800, color: badge.color, background: badge.bg, padding: "1px 5px", borderRadius: "3px", fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.6px", textTransform: "uppercase", flexShrink: 0 }}>
              {badge.label}
            </span>
          )}
        </div>
        <span style={{ fontSize: "11px", color: "#999", fontFamily: "'DM Sans', sans-serif", flexShrink: 0 }}>
          {pubDate}
        </span>
      </div>

      {/* Title */}
      <div style={{ padding: "5px 14px 0", fontSize: "12.5px", color: isSel ? "#1a1a1a" : "#333", lineHeight: "1.55", fontFamily: "Georgia, serif", fontWeight: isSel ? 700 : 400 }}>
        {story.title}
      </div>

      {/* Bottom row: source + signal bar */}
      <div style={{ padding: "7px 14px 10px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
        <span style={{ fontSize: "11px", fontWeight: 700, color: isSel ? "#c17f24" : "#b89a6a", fontFamily: "'DM Sans', sans-serif", background: isSel ? "#fdecc8" : "#faf3e8", padding: "2px 7px", borderRadius: "3px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "130px" }}>
          {story.source}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: "5px", flexShrink: 0 }}>
          <span style={{ fontSize: "10px", color: "#bbb", fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.5px" }}>
            signal
          </span>
          <div style={{ width: "44px", height: "3px", background: "#f0ebe2", borderRadius: "2px", overflow: "hidden" }}>
            <div style={{ width: `${barFill}%`, height: "100%", background: isSel ? "#c17f24" : "#d4b896", borderRadius: "2px", transition: "width 0.3s ease" }} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Sidebar shell ─────────────────────────────────────────────────────────────
export default function Sidebar({ stories, selectedStory, onStoryClick }) {
  const storyCount = stories.length;

  return (
    <div style={{ width: "290px", minWidth: "290px", borderRight: "1px solid #e8e0d0", display: "flex", flexDirection: "column", background: "white" }}>

      {/* Header: logo + mini constellation */}
      <div style={{ padding: "20px 20px 18px", borderBottom: "1px solid #e8e0d0", background: "white" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: "26px", fontWeight: 900, letterSpacing: "-1px", lineHeight: 1, fontFamily: "'DM Sans', sans-serif" }}>
              AI<span style={{ color: "#c17f24" }}>SCAPE</span>
            </div>
            <div style={{ fontSize: "11.5px", color: "#b0a898", marginTop: "6px", fontStyle: "italic", fontFamily: "Georgia, serif", lineHeight: 1.4 }}>
              The full story behind<br />every AI headline
            </div>
          </div>
          <MiniConstellation />
        </div>
      </div>

      {/* Section header */}
      <div style={{ padding: "10px 16px 8px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #f5efe6" }}>
        <span style={{ fontSize: "11px", fontWeight: 700, color: "#999", textTransform: "uppercase", letterSpacing: "2px" }}>
          Trending
        </span>
        <span style={{ fontSize: "11px", color: "#aaa", fontFamily: "'DM Sans', sans-serif" }}>
          {storyCount} stories
        </span>
      </div>

      {/* Story list */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        {stories.map((story, idx) => (
          <StoryCard
            key={story.id}
            story={story}
            index={idx}
            isSelected={selectedStory?.id === story.id}
            onClick={onStoryClick}
          />
        ))}
      </div>
    </div>
  );
}
