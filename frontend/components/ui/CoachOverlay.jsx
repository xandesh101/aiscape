"use client";

import { useState } from "react";
import { COACH_STEPS } from "../../lib/constants";

export default function CoachOverlay({ onDismiss }) {
  const [step, setStep]       = useState(0);
  const [exiting, setExiting] = useState(false);
  const current = COACH_STEPS[step];
  const isLast  = step === COACH_STEPS.length - 1;

  const advance = () => {
    if (isLast) { setExiting(true); setTimeout(onDismiss, 300); }
    else setStep(s => s + 1);
  };

  const spotlights = {
    sidebar: { top: "10%",  left: "8px",   width: "290px", height: "60%" },
    canvas:  { top: "18%",  left: "300px", width: "55%",   height: "70%" },
    node:    { top: "25%",  left: "480px", width: "280px", height: "280px", borderRadius: "50%" },
  };
  const tooltips = {
    sidebar: { top: "38%", left: "310px" },
    canvas:  { top: "22%", left: "50%", transform: "translateX(-50%)" },
    node:    { top: "38%", right: "12px" },
  };

  const spot = spotlights[current.target];
  const tip  = tooltips[current.target];

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 200,
      opacity: exiting ? 0 : 1,
      transition: "opacity 0.3s ease",
      pointerEvents: exiting ? "none" : "auto",
    }}>
      {/* Dark overlay */}
      <div style={{ position: "absolute", inset: 0, background: "rgba(15,12,8,0.72)" }} onClick={advance} />

      {/* Spotlight cutout */}
      <div style={{
        position: "absolute",
        top: spot.top, left: spot.left,
        width: spot.width, height: spot.height,
        borderRadius: spot.borderRadius || "12px",
        boxShadow: "0 0 0 9999px rgba(15,12,8,0.72), 0 0 0 2px rgba(193,127,36,0.6), 0 0 32px rgba(193,127,36,0.25)",
        background: "transparent",
        transition: "all 0.4s cubic-bezier(0.4,0,0.2,1)",
        pointerEvents: "none",
      }} />

      {/* Tooltip card */}
      <div style={{
        position: "absolute", ...tip,
        width: "300px",
        background: "white",
        borderRadius: "12px",
        boxShadow: "0 8px 40px rgba(0,0,0,0.28)",
        border: "1px solid #e8e0d0",
        overflow: "hidden",
        animation: "coachIn 0.3s cubic-bezier(0.34,1.56,0.64,1)",
        zIndex: 201,
      }}>
        <div style={{ height: "4px", background: "linear-gradient(90deg, #c17f24, #e8a93a)" }} />
        <div style={{ padding: "18px 20px 16px" }}>

          {/* Step dots */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
            <div style={{ display: "flex", gap: "5px" }}>
              {COACH_STEPS.map((_, i) => (
                <div key={i} style={{
                  width: i === step ? "18px" : "6px", height: "6px", borderRadius: "3px",
                  background: i === step ? "#c17f24" : "#e8e0d0",
                  transition: "all 0.3s ease",
                }} />
              ))}
            </div>
            <span style={{ fontSize: "11px", color: "#ccc", fontFamily: "'DM Sans', sans-serif" }}>
              {step + 1} of {COACH_STEPS.length}
            </span>
          </div>

          {/* Emoji + title */}
          <div style={{ display: "flex", alignItems: "flex-start", gap: "10px", marginBottom: "10px" }}>
            <span style={{ fontSize: "22px", lineHeight: 1, flexShrink: 0 }}>{current.emoji}</span>
            <div style={{ fontSize: "14px", fontWeight: 700, color: "#1a1a1a", fontFamily: "'DM Sans', sans-serif", lineHeight: 1.3 }}>
              {current.title}
            </div>
          </div>

          <div style={{ fontSize: "12.5px", color: "#666", lineHeight: "1.7", fontFamily: "Georgia, serif", marginBottom: "18px" }}>
            {current.body}
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <button onClick={onDismiss} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "11px", color: "#ccc", fontFamily: "'DM Sans', sans-serif", padding: 0 }}>
              Skip tour
            </button>
            <button onClick={advance}
              style={{ background: "#c17f24", color: "white", border: "none", cursor: "pointer", fontSize: "12px", fontWeight: 700, fontFamily: "'DM Sans', sans-serif", padding: "8px 18px", borderRadius: "6px", boxShadow: "0 2px 8px rgba(193,127,36,0.35)", transition: "background 0.15s" }}
              onMouseEnter={e => e.currentTarget.style.background = "#a86d1e"}
              onMouseLeave={e => e.currentTarget.style.background = "#c17f24"}
            >
              {isLast ? "Let's go →" : "Next →"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
