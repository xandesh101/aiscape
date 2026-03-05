/**
 * Classify a story into a badge type based on title + summary keywords.
 * Returns { label, color, bg } or null if no match.
 */
export function getStoryBadge(title, summary) {
  const text = (title + " " + (summary || "")).toLowerCase();

  if (/\bearnings\b|revenue|profit|quarterly|q[1-4]\s|fiscal|eps\b|guidance|beat|miss|forecast/.test(text))
    return { label: "EARNINGS", color: "#166534", bg: "#dcfce7" };
  if (/\bipo\b|acquisition|merger|acqui|deal|billion|\$\d+b|valuation|fund|invest|capital raise|venture/.test(text))
    return { label: "DEAL",     color: "#1e3a8a", bg: "#dbeafe" };
  if (/\bsanction|export control|ban\b|restrict|tariff|trade war|geopolit|alliance|legislation|bill\b|act\b|congress|senate|pentagon|defense/.test(text))
    return { label: "POLICY",   color: "#7c2d12", bg: "#ffedd5" };
  if (/\bbreaking|just in|exclusive|developing|urgent|first look/.test(text))
    return { label: "BREAKING", color: "#991b1b", bg: "#fee2e2" };
  if (/\blaunch|announc|unveil|introduc|debut|reveal|new model|new chip|new product/.test(text))
    return { label: "LAUNCH",   color: "#5b21b6", bg: "#ede9fe" };
  if (/\bresearch|study|paper|analys|report|survey|index|data shows|according to/.test(text))
    return { label: "ANALYSIS", color: "#0f4c81", bg: "#e0f2fe" };
  if (/\bshortage|supply chain|bottleneck|constrain|capacity|yield|wafer|fab|foundry/.test(text))
    return { label: "SUPPLY",   color: "#2471a3", bg: "#eaf4fb" };
  if (/\bai\b|artificial intelligence|llm|gpu|chip|semiconductor|nvidia|tsmc|samsung|hbm|memory/.test(text))
    return { label: "HARDWARE", color: "#7d3c98", bg: "#f5eef8" };

  return null;
}

/**
 * Wrap a title string into lines of maxChars per line.
 * Returns array of line strings (up to maxLines).
 */
export function wrapTitle(title = "", maxChars = 16, maxLines = 4) {
  const words = title.split(" ");
  const lines = [];
  let cur = "";
  words.forEach(w => {
    if ((cur + " " + w).trim().length > maxChars) {
      lines.push(cur.trim());
      cur = w;
    } else {
      cur = (cur + " " + w).trim();
    }
  });
  if (cur) lines.push(cur.trim());
  return lines.slice(0, maxLines);
}
