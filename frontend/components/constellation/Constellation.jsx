"use client";

import { useState, useEffect } from "react";
import { CATEGORY_STYLES } from "../../lib/constants";
import { wrapTitle } from "../../lib/utils";

const W = 960, H = 620, cx = W / 2, cy = H / 2, R = 245;

function getPreview(reason) {
  if (!reason) return null;
  const first = reason.split(/(?<=\.)\s+/)[0] || reason;
  return first.length > 120 ? first.slice(0, 120) + "…" : first;
}

function getEdgeWeight(targetNode) {
  const count = (targetNode?.data?.articles || []).length;
  if (count >= 5) return 2.5;
  if (count >= 4) return 2.0;
  if (count >= 3) return 1.5;
  return 1.0;
}

function getNodeScale(node) {
  const count = (node.data?.articles || []).length;
  if (count >= 5) return 1.0;
  if (count >= 4) return 0.95;
  if (count >= 3) return 0.90;
  return 0.85;
}

export default function Constellation({ nodes, edges, selectedId, onSelect, triggerUrl }) {
  const [hoveredId, setHoveredId]     = useState(null);
  const [visibleCount, setVisibleCount] = useState(0);
  const [edgesVisible, setEdgesVisible] = useState(false);

  const trigger = nodes.find(n => n.data.is_trigger);
  const related = nodes.filter(n => !n.data.is_trigger);
  const totalNodes = related.length + 1;

  useEffect(() => {
    setVisibleCount(0);
    setEdgesVisible(false);
    let count = 0;
    const interval = setInterval(() => {
      count += 1;
      setVisibleCount(count);
      if (count >= totalNodes) {
        clearInterval(interval);
        setTimeout(() => setEdgesVisible(true), 120);
      }
    }, 140);
    return () => clearInterval(interval);
  }, [nodes]);

  const positions = { trigger: { x: cx, y: cy } };
  related.forEach((n, i) => {
    const angle = (2 * Math.PI * i) / related.length - Math.PI / 2;
    positions[n.id] = { x: cx + R * Math.cos(angle), y: cy + R * Math.sin(angle) };
  });

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>

      {/* ── How it works legend — real HTML, absolutely positioned ── */}
      <div style={{
        position: "absolute", top: "16px", left: "16px",
        zIndex: 10,
        background: "rgba(253,248,244,0.94)",
        border: "1px solid #e8e0d0",
        borderRadius: "10px",
        padding: "12px 14px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.07)",
        backdropFilter: "blur(4px)",
        maxWidth: "210px",
        pointerEvents: "none",
      }}>
        {/* Header */}
        <div style={{
          fontSize: "9px", fontWeight: 800, color: "#c17f24",
          fontFamily: "'DM Sans', sans-serif",
          textTransform: "uppercase", letterSpacing: "2px",
          marginBottom: "8px",
        }}>
          How it works
        </div>

        {/* Explanation */}
        <div style={{
          fontSize: "11px", color: "#5a4a38",
          fontFamily: "Georgia, serif", lineHeight: "1.6",
          marginBottom: "10px",
        }}>
          Each headline is analyzed across <strong style={{ color: "#c17f24" }}>5 industry dimensions</strong>. Every node sources real articles connecting that story to its broader world.
        </div>

        {/* Dimension pills — compact, single line each */}
        <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginBottom: "10px" }}>
          {[
            { emoji: "🏦", color: "#1a7a4a", label: "Market & Investment",    desc: "Stocks · capex · analyst signals"    },
            { emoji: "🌐", color: "#c0392b", label: "Geopolitics & Trade",    desc: "Policy · export controls · alliances" },
            { emoji: "🏭", color: "#2471a3", label: "Manufacturing & Supply", desc: "Fabs · yield · supply chain"           },
            { emoji: "⚡", color: "#7d3c98", label: "Silicon & Architecture", desc: "Chips · process nodes · design"        },
            { emoji: "🤖", color: "#b7770d", label: "AI Models & Deployment", desc: "LLMs · inference · cloud rollout"      },
          ].map(({ emoji, color, label, desc }) => (
            <div key={label} style={{
              display: "flex", alignItems: "flex-start", gap: "6px",
              background: `${color}08`,
              border: `1px solid ${color}22`,
              borderRadius: "6px",
              padding: "4px 7px",
            }}>
              <span style={{ fontSize: "11px", lineHeight: 1, flexShrink: 0, marginTop: "1px" }}>{emoji}</span>
              <div>
                <div style={{ fontSize: "10px", fontWeight: 700, color, fontFamily: "'DM Sans', sans-serif", lineHeight: 1.2 }}>
                  {label}
                </div>
                <div style={{ fontSize: "9px", color: "#9a8a78", fontFamily: "'DM Sans', sans-serif", lineHeight: 1.3 }}>
                  {desc}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div style={{
          paddingTop: "8px",
          borderTop: "1px solid #f0ebe2",
          fontSize: "9.5px", color: "#b89a6a",
          fontFamily: "Georgia, serif", fontStyle: "italic",
          lineHeight: 1.5,
        }}>
          Click any node to read the full analysis and its sources →
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "100%", display: "block" }}>

      {/* Dot grid */}
      <defs>
        <pattern id="dotGrid" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="#c8bfb0" opacity="0.45" />
        </pattern>
        <radialGradient id="dotFade" cx="50%" cy="50%" r="50%">
          <stop offset="0%"  stopColor="white" stopOpacity="1" />
          <stop offset="55%" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="dotMask">
          <rect width={W} height={H} fill="url(#dotGrid)" />
          <rect width={W} height={H} fill="url(#dotFade)" style={{ mixBlendMode: "multiply" }} />
        </mask>
      </defs>
      <rect width={W} height={H} fill="url(#dotGrid)" opacity="0.6" />

      {/* Outer orbit ring */}
      <circle cx={cx} cy={cy} r={R * 1.65} fill="none" stroke="#e2d9cc" strokeWidth="0.75"
        strokeDasharray="3 11"
        style={{ opacity: edgesVisible ? 0.5 : 0, transition: "opacity 0.6s ease" }} />

      {/* Inner orbit ring */}
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#e2d9cc" strokeWidth="1" strokeDasharray="5 9"
        style={{ opacity: edgesVisible ? 1 : 0, transition: "opacity 0.4s ease" }} />

      {/* Edges */}
      {edges.map(e => {
        const f = positions[e.source], t = positions[e.target];
        if (!f || !t) return null;
        const dx = t.x - f.x, dy = t.y - f.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const x1 = f.x + (dx / dist) * 65, y1 = f.y + (dy / dist) * 65;
        const x2 = t.x - (dx / dist) * 95, y2 = t.y - (dy / dist) * 95;
        const targetNode = nodes.find(n => n.id === e.target);
        const cat      = CATEGORY_STYLES[targetNode?.data?.category] || CATEGORY_STYLES.default;
        const isActive = e.target === selectedId || e.target === hoveredId;
        const weight   = getEdgeWeight(targetNode);
        return (
          <g key={e.id} style={{ opacity: edgesVisible ? 1 : 0, transition: "opacity 0.5s ease" }}>
            <line x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={isActive ? cat.color : "#c8bfb0"}
              strokeWidth={isActive ? weight + 1 : weight}
              strokeOpacity={isActive ? 1 : 0.6}
              strokeDasharray={isActive ? "" : "4 7"} />
          </g>
        );
      })}

      {/* Category nodes */}
      {related.map((node, nodeIdx) => {
        const pos          = positions[node.id];
        const cat          = CATEGORY_STYLES[node.data.category] || CATEGORY_STYLES.default;
        const isSelected   = node.id === selectedId;
        const isHovered    = node.id === hoveredId && !isSelected;
        const preview      = getPreview(node.data.connection_reason);
        const isVisible    = visibleCount >= nodeIdx + 2;
        const scale        = getNodeScale(node);
        const articleCount = (node.data.articles || []).length;
        const cardW        = Math.round(175 * scale);
        const cardH        = Math.round(110 * scale);

        const tooltipW = 240, tooltipH = 80;
        const aboveNode = pos.y > cy;
        const tooltipY  = aboveNode ? pos.y - 62 - tooltipH : pos.y + 62;
        let tooltipX    = pos.x - tooltipW / 2;
        tooltipX        = Math.max(8, Math.min(W - tooltipW - 8, tooltipX));
        const arrowX    = Math.min(Math.max(pos.x, tooltipX + 12), tooltipX + tooltipW - 12);

        return (
          <g key={node.id}
            onClick={() => onSelect(isSelected ? null : node)}
            onMouseEnter={() => setHoveredId(node.id)}
            onMouseLeave={() => setHoveredId(null)}
            style={{
              cursor: "pointer",
              opacity: isVisible ? 1 : 0,
              transform: isVisible ? "scale(1)" : "scale(0.6)",
              transformOrigin: `${pos.x}px ${pos.y}px`,
              transition: "opacity 0.35s ease, transform 0.35s cubic-bezier(0.34,1.56,0.64,1)",
            }}
          >
            {isSelected && <circle cx={pos.x} cy={pos.y} r={84} fill={cat.bg} stroke={cat.border} strokeWidth="1.5" opacity="0.6" />}
            {isHovered  && <circle cx={pos.x} cy={pos.y} r={82} fill={cat.bg} stroke={cat.border} strokeWidth="1"   opacity="0.4" />}

            <rect x={pos.x - cardW / 2} y={pos.y - cardH / 2} width={cardW} height={cardH} rx={10}
              fill={isSelected || isHovered ? cat.bg : `${cat.color}08`}
              stroke={isSelected || isHovered ? cat.color : cat.border}
              strokeWidth={isSelected ? 2 : isHovered ? 1.5 : 1}
              style={{
                filter: isSelected ? `drop-shadow(0 3px 10px ${cat.color}33)` : isHovered ? `drop-shadow(0 4px 14px ${cat.color}28)` : "drop-shadow(0 1px 4px rgba(0,0,0,0.06))",
                transition: "all 0.15s",
              }} />

            <text x={pos.x} y={pos.y - 26} textAnchor="middle" fontSize={Math.round(22 * scale)} fontFamily="sans-serif">{cat.emoji}</text>
            <text x={pos.x} y={pos.y + 4}  textAnchor="middle" fontSize={Math.round(10.5 * scale)} fill={cat.color} fontFamily="'DM Sans', sans-serif" fontWeight="700" letterSpacing="0.8">
              {node.data.category_label?.toUpperCase() || ""}
            </text>

            {/* Article count pill */}
            <rect x={pos.x - 32} y={pos.y + 13} width={64} height={19} rx={9}
              fill={isSelected || isHovered ? cat.color : `${cat.color}22`}
              style={{ transition: "fill 0.15s" }} />
            <text x={pos.x} y={pos.y + 25} textAnchor="middle" fontSize="10.5"
              fill={isSelected || isHovered ? "white" : cat.color}
              fontFamily="'DM Sans', sans-serif" fontWeight="700" style={{ transition: "fill 0.15s" }}>
              {articleCount} {articleCount === 1 ? "article" : "articles"}
            </text>

            {isSelected && (
              <text x={pos.x} y={pos.y + 42} textAnchor="middle" fontSize="9.5" fill={cat.color} fontFamily="'DM Sans', sans-serif">▶ see panel</text>
            )}
            {isHovered && !isSelected && (
              <text x={pos.x} y={pos.y + 42} textAnchor="middle" fontSize="9.5" fill={cat.color} fontFamily="'DM Sans', sans-serif" opacity="0.7">click to explore</text>
            )}

            {/* Hover tooltip */}
            {isHovered && preview && (
              <g style={{ pointerEvents: "none" }}>
                <rect x={tooltipX} y={tooltipY} width={tooltipW} height={tooltipH} rx={8}
                  fill="white" stroke={cat.border} strokeWidth="1.5"
                  style={{ filter: `drop-shadow(0 4px 16px ${cat.color}22)` }} />
                <rect x={tooltipX} y={tooltipY} width={tooltipW} height={4} rx={4} fill={cat.color} opacity="0.7" />
                {aboveNode
                  ? <polygon points={`${arrowX - 6},${tooltipY + tooltipH} ${arrowX + 6},${tooltipY + tooltipH} ${arrowX},${tooltipY + tooltipH + 8}`} fill="white" stroke={cat.border} strokeWidth="1" />
                  : <polygon points={`${arrowX - 6},${tooltipY} ${arrowX + 6},${tooltipY} ${arrowX},${tooltipY - 8}`} fill="white" stroke={cat.border} strokeWidth="1" />
                }
                <foreignObject x={tooltipX + 10} y={tooltipY + 10} width={tooltipW - 20} height={tooltipH - 14}>
                  <div xmlns="http://www.w3.org/1999/xhtml" style={{ fontSize: "10.5px", fontFamily: "Georgia, serif", fontStyle: "italic", color: "#444", lineHeight: "1.55", overflow: "hidden" }}>
                    {preview}
                  </div>
                </foreignObject>
              </g>
            )}
          </g>
        );
      })}

      {/* Trigger / origin story node */}
      {trigger && (() => {
        const pos   = positions["trigger"];
        const lines = wrapTitle(trigger.data.title);
        const isTriggerVisible = visibleCount >= 1;
        return (
          <g
            onClick={() => triggerUrl && window.open(triggerUrl, "_blank")}
            style={{
              cursor: triggerUrl ? "pointer" : "default",
              opacity: isTriggerVisible ? 1 : 0,
              transform: isTriggerVisible ? "scale(1)" : "scale(0.5)",
              transformOrigin: `${pos.x}px ${pos.y}px`,
              transition: "opacity 0.4s ease, transform 0.4s cubic-bezier(0.34,1.56,0.64,1)",
            }}
          >
            <circle cx={pos.x} cy={pos.y} r={58}
              fill="#fdf6e3" stroke="#c17f24" strokeWidth="2"
              style={{ filter: "drop-shadow(0 4px 14px rgba(193,127,36,0.18))" }} />
            <text x={pos.x} y={pos.y - 40} textAnchor="middle" fontSize="14">📰</text>
            <text x={pos.x} y={pos.y - 28} textAnchor="middle" fontSize="9.5" fill="#c17f24" fontFamily="'DM Sans', sans-serif" fontWeight="700" letterSpacing="1.5">
              ORIGIN STORY
            </text>
            {lines.map((line, li) => (
              <text key={li} x={pos.x} y={pos.y - 12 + li * 13}
                textAnchor="middle" fontSize="10" fill="#1a1a1a"
                fontFamily="Georgia, serif" fontWeight="bold">{line}</text>
            ))}
            {triggerUrl && (
              <text x={pos.x} y={pos.y + 44} textAnchor="middle" fontSize="10" fill="#c17f24" fontFamily="'DM Sans', sans-serif" fontWeight="600">
                ↗ read article
              </text>
            )}
          </g>
        );
      })()}
    </svg>
    </div>
  );
}