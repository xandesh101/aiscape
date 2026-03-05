export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const CATEGORY_STYLES = {
  market_investment:    { color: "#1a7a4a", bg: "#eafaf1", border: "#a9dfbf", emoji: "🏦" },
  geopolitics_trade:    { color: "#c0392b", bg: "#fdf0ef", border: "#f1948a", emoji: "🌐" },
  manufacturing_supply: { color: "#2471a3", bg: "#eaf4fb", border: "#85c1e9", emoji: "🏭" },
  silicon_architecture: { color: "#7d3c98", bg: "#f5eef8", border: "#c39bd3", emoji: "⚡" },
  ai_deployment:        { color: "#b7770d", bg: "#fef9e7", border: "#f8c471", emoji: "🤖" },
  trigger:              { color: "#c17f24", bg: "#fdf6e3", border: "#f0c070", emoji: "📰" },
  default:              { color: "#666",    bg: "#f5f5f5", border: "#ddd",    emoji: "•"  },
};

export const COACH_STEPS = [
  {
    target: "sidebar",
    title: "Start with a trending story",
    body: "AISCAPE curates the most signal-rich AI stories from 53 global sources — spanning markets, geopolitics, supply chain, silicon, and deployment. Pick any story that catches your eye.",
    arrow: "right",
    emoji: "📰",
  },
  {
    target: "canvas",
    title: "Watch the connections appear",
    body: "Every story ripples across five industry dimensions — Market, Geopolitics, Manufacturing, Silicon, and AI Deployment. Each node shows how the headline connects to that world.",
    arrow: "down",
    emoji: "🔭",
  },
  {
    target: "node",
    title: "Click any node to go deeper",
    body: "Each category node opens a full analysis panel: why these developments are structurally linked, and the source articles that back it up.",
    arrow: "left",
    emoji: "⚡",
  },
];
