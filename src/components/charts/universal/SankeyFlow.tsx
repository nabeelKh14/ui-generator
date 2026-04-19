"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface SankeyStage {
  name: string;
  items: { label: string; value?: string }[];
}

interface SankeyFlowProps {
  stages?: SankeyStage[];
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const SankeyFlow: React.FC<SankeyFlowProps> = ({
  stages = [],
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width = 280, height = 150 } = useVideoConfig();

  const animationProgress = animate ? Math.min(1, (frame - startFrame) / 800) : 1;

  const defaultStages: SankeyStage[] = [
    { name: "Stage 1", items: [{ label: "NVDA", value: "$695B" }] },
    { name: "Stage 2", items: [{ label: "OpenAI" }, { label: "CoreWeave" }] },
    { name: "Revenue", items: [{ label: "Revenue", value: "$37B" }] },
  ];

  const flowStages = stages.length > 0 ? stages : defaultStages;
  const stageX = [25, 110, 200];

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <line x1={97} y1={10} x2={97} y2={140} stroke={colors.muted2} strokeWidth={1} strokeDasharray="3,3" />
      <line x1={183} y1={10} x2={183} y2={140} stroke={colors.muted2} strokeWidth={1} strokeDasharray="3,3" />

      {flowStages[0].items.map((item, i) => (
        <g key={`s0-${i}`}>
          <rect x={8} y={45 + i * 15} width={72} height={60} rx={6} fill={colors.negative} opacity={animationProgress} />
          <text x={44} y={79} textAnchor="middle" fontSize={9} fill={colors.primary} fontWeight={700} opacity={animationProgress}>{item.label}</text>
          <text x={44} y={92} textAnchor="middle" fontSize={7} fill={colors.primary} opacity={0.7 * animationProgress}>{item.value}</text>
        </g>
      ))}

      {flowStages[1].items.map((item, i) => (
        <g key={`s1-${i}`}>
          <rect x={110} y={30 + i * 52} width={58} height={38} rx={5} fill={colors.surface} stroke={colors.borderHi} strokeWidth={1} opacity={animationProgress} />
          <text x={139} y={53 + i * 52} textAnchor="middle" fontSize={8} fill={colors.primary} opacity={animationProgress}>{item.label}</text>
        </g>
      ))}

      <rect x={200} y={45} width={72} height={60} rx={6} fill={colors.positive} opacity={0.8 * animationProgress} />
      <text x={236} y={76} textAnchor="middle" fontSize={9} fill={colors.background} fontWeight={700} opacity={animationProgress}>Revenue</text>
      <text x={236} y={89} textAnchor="middle" fontSize={7} fill={colors.background} opacity={0.7 * animationProgress}>$37B</text>

      <path d={`M 80 65 C 90 57 100 50 110 49`} fill="none" stroke={colors.negative} strokeWidth={8} opacity={0.18 * animationProgress} />
      <path d={`M 80 100 C 90 103 100 97 110 95`} fill="none" stroke={colors.negative} strokeWidth={5} opacity={0.18 * animationProgress} />
      <path d={`M 168 49 C 180 54 190 62 200 68`} fill="none" stroke={colors.positive} strokeWidth={10} opacity={0.15 * animationProgress} />
      <path d={`M 168 95 C 180 88 190 78 200 74`} fill="none" stroke={colors.positive} strokeWidth={5} opacity={0.15 * animationProgress} />
    </svg>
  );
};

export default SankeyFlow;