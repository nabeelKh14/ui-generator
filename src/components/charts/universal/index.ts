// ============================================================
// UNIVERSAL CHART COMPONENTS
// 21 dark-mode chart types with customizable colors prop
// ============================================================

export interface ChartColors {
  background: string;
  surface: string;
  card: string;
  border: string;
  borderHi: string;
  primary: string;
  secondary: string;
  muted: string;
  muted2: string;
  accent: string;
  accent2: string;
  accent3: string;
  positive: string;
  negative: string;
}

export const defaultColors: ChartColors = {
  background: "#080808",
  surface: "#0e0e0e",
  card: "#111111",
  border: "rgba(255,255,255,0.07)",
  borderHi: "rgba(255,255,255,0.14)",
  primary: "#F0EDE6",
  secondary: "#555555",
  muted: "#555555",
  muted2: "#333333",
  accent: "#E3120B",
  accent2: "#4DFF6E",
  accent3: "#0033FF",
  positive: "#4DFF6E",
  negative: "#E3120B",
};

export { CliffChart } from "./CliffChart";
export { DivergenceChart } from "./DivergenceChart";
export { RaceChart } from "./RaceChart";
export { WaterfallChart } from "./WaterfallChart";
export { ProportionalBars } from "./ProportionalBars";
export { ForecastComparison } from "./ForecastComparison";
export { HalfCircleGauge } from "./HalfCircleGauge";
export { DonutRing } from "./DonutRing";
export { WaffleGrid } from "./WaffleGrid";
export { NetworkGraph } from "./NetworkGraph";
export { SankeyFlow } from "./SankeyFlow";
export { CountdownTimeline } from "./CountdownTimeline";
export { BubbleChart } from "./BubbleChart";
export { DominoChain } from "./DominoChain";
export { DataMonument } from "./DataMonument";
export { GhostWatermark } from "./GhostWatermark";
export { SplitCurtain } from "./SplitCurtain";
export { GeologicalLayers } from "./GeologicalLayers";
export { SparklineChart } from "./SparklineChart";
export { AreaChart } from "./AreaChart";
export { BarChart } from "./BarChart";