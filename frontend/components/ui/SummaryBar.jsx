"use client";

export default function SummaryBar({ selectedStory, loading, summary }) {
  const showPlaceholder = !selectedStory || loading;

  return (
    <div style={{ borderBottom: "1px solid #e8e0d0", background: "white", flexShrink: 0 }}>
      {showPlaceholder && (
        <div style={{ padding: "14px 28px", color: "#999", fontSize: "12px", fontFamily: "Georgia, serif", fontStyle: "italic" }}>
          {!selectedStory ? "← Select a story to reveal the full picture" : "\u00A0"}
        </div>
      )}

      {selectedStory && !loading && summary && (() => {
        const [headline, body] = summary.includes("||") ? summary.split("||") : ["", summary];
        return (
          <div style={{ display: "flex", alignItems: "stretch", maxHeight: "130px", overflow: "hidden" }}>
            {/* Gold left accent */}
            <div style={{ width: "4px", background: "linear-gradient(180deg, #c17f24, #e8a93a)", flexShrink: 0 }} />

            <div style={{ flex: 1, padding: "14px 24px 14px 20px", overflowY: "auto", display: "flex", gap: "24px", alignItems: "flex-start" }}>
              {/* Left: label + headline */}
              <div style={{ minWidth: "200px", maxWidth: "260px", flexShrink: 0 }}>
                <div style={{ fontSize: "11px", fontWeight: 700, color: "#c17f24", textTransform: "uppercase", letterSpacing: "2px", marginBottom: "6px" }}>
                  The Bigger Picture
                </div>
                {headline && (
                  <div style={{ fontSize: "15px", fontWeight: 700, color: "#1a1a1a", fontFamily: "Georgia, serif", lineHeight: "1.35" }}>
                    {headline}
                  </div>
                )}
              </div>

              {/* Vertical divider */}
              <div style={{ width: "1px", background: "#f0ebe2", alignSelf: "stretch", flexShrink: 0, marginTop: "2px" }} />

              {/* Body prose */}
              {body && (
                <div style={{ fontSize: "12.5px", color: "#555", lineHeight: "1.8", fontFamily: "Georgia, serif", fontStyle: "italic", flex: 1 }}>
                  {body}
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
