/**
 * Shared chart look. Text and gridlines follow the page theme; categorical hues
 * are a fixed, colour-blind-checked order and are never cycled by rank.
 */
export const CHART_COLORS = {
  light: ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"],
  dark: ["#338ced", "#e76624", "#00a888", "#d28e05", "#e24d8b", "#0aac23", "#9887ef", "#eb6263"],
};

/** Single-hue ramp for magnitude (calendar, heatmap). */
export const CHART_SEQUENCE = ["#cce3fd", "#84b9f3", "#338ced", "#1b64be", "#0e3d7e"];

const text = "var(--ui-page-text, #171717)";
const muted = "var(--ui-page-muted, #737373)";
const line = "var(--ui-page-border, #e5e5e5)";

export const CHART_THEME = {
  text: { fontFamily: "inherit", fontSize: 12, fill: muted },
  axis: {
    domain: { line: { stroke: "transparent" } },
    ticks: { line: { stroke: "transparent" }, text: { fontSize: 12, fill: muted } },
    legend: { text: { fontSize: 12, fill: muted } },
  },
  grid: { line: { stroke: line, strokeWidth: 1 } },
  legends: { text: { fontSize: 12, fill: text } },
  labels: { text: { fontSize: 12, fontWeight: 500 } },
  crosshair: { line: { stroke: muted, strokeWidth: 1, strokeOpacity: 0.6 } },
  tooltip: {
    container: {
      background: "var(--ui-page-surface, #ffffff)",
      color: text,
      fontSize: 12,
      border: `1px solid ${line}`,
      borderRadius: 8,
      boxShadow: "0 8px 24px rgba(0, 0, 0, 0.08)",
    },
  },
};
