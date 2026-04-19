// ============================================================
// GAY ISHAAN DESIGN SYSTEM TOKENS
// Schema from brand-master-v2.html
// ============================================================

import { FC, useMemo } from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";

// ───────────────────────────────────────────────────────────────
// DARK MODE (Broadcast / Video)
// ───────────────────────────────────────────────────────────────
export const dark = {
  background: "#080808",
  surface: "#0e0e0e",
  card: "#111111",
  border: "rgba(255,255,255,0.07)",
  borderHi: "rgba(255,255,255,0.14)",
  offWhite: "#F0EDE6",
  muted: "#555555",
  muted2: "#333333",
  red: "#E3120B",
  blue: "#0033FF",
  green: "#4DFF6E",
  sigRed: "#FF4D4D",
  orange: "rgba(218,123,50,0.85)",
} as const;

export type DarkModeTokens = typeof dark;

// ───────────────────────────────────────────────────────────────
// LIGHT MODE (Editorial / Data Charts)
// ───────────────────────────────────────────────────────────────
export const light = {
  parchment: "#F2E8D5",
  beige: "#f5f1e8",
  ink: "#1A1A1A",
  charcoal: "#2c2c2c",
  dataBlue: "#4a90ba",
  dataOrange: "rgba(218,123,50,0.85)",
  greenBar: "#6BBF6B",
  tan: "#D4A574",
  warmBrown: "#8b7355",
  greyLine: "#C8C0B4",
} as const;

export type LightModeTokens = typeof light;

// ───────────────────────────────────────────────────────────────
// TYPOGRAPHY
// ───────────────────────────────────────────────────────────────
export const typography = {
  heading: "Syne, sans-serif",
  display: "Syne 800",
  displayWeight: 800,
  displaySize: "clamp(44px,6vw,80px)",
  headline: "Syne 700",
  headlineWeight: 700,
  headlineSize: "clamp(22px,2.8vw,36px)",
  mono: "'Syne Mono', monospace",
  monoSize: { small: "9px", medium: "10px", large: "12px" },
  serif: "'DM Serif Display', serif",
  serifItalic: "'DM Serif Display', serif italic",
  body: "Syne, sans-serif",
  bodyWeight: 400,
  systemStack: "Segoe UI, Helvetica Neue, Arial, sans-serif",
} as const;

// ───────────────────────────────────────────────────────────────
// ANIMATION SPECS (from brand-master-v2.html)
// ───────────────────────────────────────────────────────────────
export const animations = {
  dash: {
    name: "dash",
    timing: "1.6s cubic-bezier(0.4, 0, 0.2, 1) forwards",
    property: "stroke-dashoffset",
  },
  growY: {
    name: "growY",
    timing: "1s cubic-bezier(0.4, 0, 0.2, 1) forwards",
    property: "scaleY",
    origin: "bottom",
  },
  growX: {
    name: "growX",
    timing: "1s cubic-bezier(0.4, 0, 0.2, 1) forwards",
    property: "scaleX",
    origin: "left",
  },
  fadeIn: {
    name: "fadeIn",
    timing: "0.8s ease forwards",
    property: "opacity + translateY",
  },
  pulse: {
    name: "pulse",
    timing: "1.4s infinite",
    property: "opacity",
  },
  spin: {
    name: "spin",
    timing: "1s linear infinite",
    property: "rotate",
  },
  waffleIn: {
    name: "waffleIn",
    timing: "ease forwards",
    property: "scale",
    stagger: 40,
  },
  nodeIn: {
    name: "nodeIn",
    timing: "ease forwards",
    property: "radius",
  },
} as const;

export const timing = {
  entry: { min: 600, max: 1200 },
  stagger: { min: 80, max: 120 },
  easing: "cubic-bezier(0.4, 0, 0.2, 1)",
} as const;

// ───────────────────────────────────────────────────────────────
// CHART PROMPTS (for AI generation)
// ───────────────────────────────────────────────────────────────
export const chartPrompts = {
  cliff: "cliff chart — green rise, red crash, peak dot, −88% badge, stroke-dashoffset animation",
  divergence: "divergence chart — red spending soars, green revenue flat, red fill gap, dashed gap annotation",
  race: "race chart — forecast curves rising vs flat burn line, TODAY vertical marker",
  waterfall: "waterfall bar — vertical, tallest to shortest, animated scaleY from bottom",
  proportional: "proportional horizontal bars — full-width red vs tiny green, animated scaleX",
  forecast: "forecast comparison bars — dashed outlines for projections, solid fills for confirmed data",
  gauge: "half-circle gauge — arc fills to value, animated stroke-dashoffset, counter inside",
  donut: "donut ring — circular partial fill, animated counter inside",
  waffle: "waffle grid — 10×10, green = returned, red = spent, staggered reveal animation",
  network: "network graph — central hub, bezier paths with amounts, arrow markers, break X",
  sankey: "sankey flow — 3 stages, proportional curved paths, stage dividers",
  countdown: "countdown timeline — vertical spine, date nodes, events branching right, pulsing unknowns",
  bubble: "bubble chart — circles sized to data, dashed = forecast, solid = confirmed, scale contrast",
  domino: "domino chain — numbered boxes, arrows, cascade to BREAKS",
  monument: "data monument — giant numbers stacked like epitaph, one finding per line, ghost scar",
  ghost: "ghost watermark — faint crash line background, solid data cards floating over it",
  curtain: "split curtain — beige chart top half, dark bottom with closing text, animates down",
  layers: "geological layers — horizontal bands, lightest forecast top, darkest confirmed reality bottom",
  // Light mode variants
  cliffLight: "cliff chart (editorial) — beige bg, Georgia serif, green rise, red crash, same data",
  waterfallLight: "waterfall bar (editorial) — blue primary, orange comparison, max 2 data colours, system font",
  divergenceLight: "divergence chart (editorial) — blue rise, tan flat, red fill gap, axis labels, source note",
  gaugeLight: "half-circle gauge (editorial) — beige bg, red fill arc, Georgia serif counter",
  proportionalLight: "proportional bars (editorial) — blue primary, orange secondary, source note, beige bg",
  networkLight: "network graph (editorial) — charcoal nodes, red hub, warm beige bg, Georgia font",
} as const;

// ───────────────────────────────────────────────────────────────
// DESIGN TOKENS OBJECT (for API / integration)
// ───────────────────────────────────────────────────────────────
export const designTokens = {
  dark,
  light,
  typography,
  animations,
  timing,
  chartPrompts,
} as const;

export type DesignTokens = typeof designTokens;

// ───────────────────────────────────────────────────────────────
// HOOK FOR MODE SELECTION
// ───────────────────────────────────────────────────────────────
export function useDesignTokens(mode: "dark" | "light") {
  return useMemo(() => (mode === "dark" ? dark : light), [mode]);
}

// ───────────────────────────────────────────────────────────────
// COLOR HELPER
// ───────────────────────────────────────────────────────────────
export function getColor(token: keyof typeof dark, mode: "dark" | "light" = "dark"): string {
  const palette = mode === "dark" ? dark : light;
  return palette[token] as string;
}