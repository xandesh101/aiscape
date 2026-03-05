"use client";

import { useState } from "react";
import { CATEGORY_STYLES } from "../../lib/constants";

const MIN_WIDTH = 340;
const MAX_WIDTH = 780;

export default function DetailPanel({ node, onClose, storyId, panelWidth, onResize }) {
  const [copied, setCopied]   = useState(false);
  const [dragging, setDragging] = useState(false);

  if (!node) return null;

  const cat      = CATEGORY_STYLES[node.data.category] || CATEGORY_STYLES.default;
  const articles = node.data.articles || [];

  // ── Share ──────────────────────────────────────────────────────────────────
  const handleShare = () => {
    const base = window.location.origin + window.location.pathname;
    const url  = `${base}?story=${storyId}&node=${node.data.category}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  };

  // ── Drag-to-resize ─────────────────────────────────────────────────────────
  const startDrag = (e) => {
    e.preventDefault();
    setDragging(true);
    const startX     = e.clientX;
    const startWidth = panelWidth;

    const onMove = (ev) => {
      const delta    = startX - ev.clientX;
      const newWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, startWidth + delta));
      onResize(newWidth);
    };
    const onUp = () => {
      setDragging(false);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  return (
    <div style={{
      position: "fixed", top: 0, right: 0, bottom: 0,
      width: `${panelWidth}px`,
      background: "white",
      borderLeft: `3px solid ${cat.color}`,
      boxShadow: "-6px 0 32px rgba(0,0,0,0.10)",
      display: "flex", flexDirection: "column",
      animation: "slideIn 0.22s ease",
      zIndex: 50,
      userSelect: dragging ? "none" : "auto",
    }}>

      {/* Drag handle */}
      <div onMouseDown={startDrag} title="Drag to resize"
        style={{ position: "absolute", left: "-4px", top: 0, bottom: 0, width: "8px", cursor: "col-resize", zIndex: 51, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="drag-grip" style={{
          width: "4px", height: "40px", borderRadius: "2px",
          background: dragging ? cat.color : "#e8e0d0",
          opacity: dragging ? 1 : 0,
          transition: "opacity 0.15s, background 0.15s",
        }} />
      </div>

      {/* Header */}
      <div style={{ padding: "18px 20px 14px", borderBottom: `1px solid ${cat.border}`, background: cat.bg, display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "20px" }}>{cat.emoji}</span>
          <span style={{ fontSize: "12px", fontWeight: 700, color: cat.color, textTransform: "uppercase", letterSpacing: "1.5px" }}>
            {node.data.category_label}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
          {/* Share button */}
          <button onClick={handleShare} title="Copy link to this connection"
            style={{ display: "flex", alignItems: "center", gap: "5px", background: copied ? "#eafaf1" : "white", border: `1px solid ${copied ? "#a9dfbf" : "#e8e0d0"}`, borderRadius: "6px", padding: "4px 10px", cursor: "pointer", fontSize: "11px", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, color: copied ? "#1a7a4a" : "#999", transition: "all 0.2s ease" }}
            onMouseEnter={e => { if (!copied) { e.currentTarget.style.borderColor = cat.border; e.currentTarget.style.color = cat.color; }}}
            onMouseLeave={e => { if (!copied) { e.currentTarget.style.borderColor = "#e8e0d0"; e.currentTarget.style.color = "#999"; }}}
          >
            {copied ? (
              <>
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6l3 3 5-5" stroke="#1a7a4a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                  <path d="M4.5 7.5L7 5m0 0l1.5-1.5a2.121 2.121 0 013 3L10 8a2.121 2.121 0 01-3 0L5.5 6.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                  <path d="M5 8.5l-1.5 1.5a2.121 2.121 0 01-3-3L2 5.5a2.121 2.121 0 013 0L6.5 7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                </svg>
                Share
              </>
            )}
          </button>

          {/* Close */}
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#888", fontSize: "20px", padding: 0, lineHeight: 1 }}>×</button>
        </div>
      </div>

      {/* Scrollable body */}
      <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>

        {/* TL;DR bullets */}
        {node.data.tldr?.length > 0 && (
          <div style={{ marginBottom: "22px" }}>
            <div style={{ fontSize: "11px", fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ background: cat.color, color: "white", fontSize: "10px", fontWeight: 800, padding: "2px 6px", borderRadius: "3px", letterSpacing: "1px" }}>TL;DR</span>
              <span>5 things to know</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
              {node.data.tldr.map((bullet, i) => (
                <div key={i} style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                  <span style={{ fontSize: "11px", fontWeight: 800, color: "white", background: cat.color, borderRadius: "50%", width: "17px", height: "17px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: "1px", opacity: 0.85, fontFamily: "'DM Sans', sans-serif" }}>
                    {i + 1}
                  </span>
                  <span style={{ fontSize: "12.5px", color: "#333", fontFamily: "'DM Sans', sans-serif", lineHeight: "1.55", fontWeight: 500 }}>
                    {bullet}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ height: "1px", background: "#f0ebe2", marginBottom: "18px" }} />

        {/* Why This Is Connected */}
        <div style={{ marginBottom: "22px" }}>
          <div style={{ fontSize: "11px", fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: "10px" }}>
            Why This Is Connected
          </div>
          <div style={{ fontSize: "13.5px", color: "#333", lineHeight: "1.8", fontFamily: "Georgia, serif", fontStyle: "italic", borderLeft: `3px solid ${cat.border}`, paddingLeft: "14px" }}>
            {node.data.connection_reason}
          </div>
        </div>

        <div style={{ height: "1px", background: "#f0ebe2", marginBottom: "18px" }} />

        {/* Sources */}
        <div>
          <div style={{ fontSize: "11px", fontWeight: 700, color: "#888", textTransform: "uppercase", letterSpacing: "1.5px", marginBottom: "12px" }}>
            Sources · {articles.length}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {articles.map((a, i) => {
              const title       = a.title || "";
              const displayTitle = title.length > 80 ? title.slice(0, 80) + "…" : title;
              const pubDate     = a.published
                ? new Date(a.published).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                : null;
              return (
                <a key={i} href={a.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
                  <div
                    style={{ display: "flex", borderRadius: "8px", border: "1px solid #ece5da", background: "white", overflow: "hidden", transition: "all 0.15s", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}
                    onMouseEnter={e => { e.currentTarget.style.boxShadow = `0 3px 12px ${cat.color}22`; e.currentTarget.style.borderColor = cat.border; }}
                    onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.04)"; e.currentTarget.style.borderColor = "#ece5da"; }}
                  >
                    <div style={{ width: "4px", background: cat.color, flexShrink: 0, opacity: 0.7 }} />
                    <div style={{ flex: 1, padding: "10px 12px", minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "5px" }}>
                        <span style={{ fontSize: "11px", fontWeight: 800, color: cat.color, fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.5px", background: cat.bg, padding: "1px 6px", borderRadius: "3px" }}>
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span style={{ fontSize: "11px", color: cat.color, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>{a.source}</span>
                      </div>
                      <div style={{ fontSize: "12.5px", color: "#1a1a1a", fontFamily: "Georgia, serif", lineHeight: "1.5", fontWeight: 600, marginBottom: "6px" }}>
                        {displayTitle}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        {pubDate && <span style={{ fontSize: "11px", color: "#999", fontFamily: "'DM Sans', sans-serif" }}>{pubDate}</span>}
                        <span style={{ fontSize: "11px", color: cat.color, marginLeft: "auto", fontWeight: 600 }}>Read ↗</span>
                      </div>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
