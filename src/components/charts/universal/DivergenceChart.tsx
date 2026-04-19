"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface DivergenceChartProps {
  topData: number[];
  bottomData: number[];
  topLabel?: string;
  bottomLabel?: string;
  gap?: string;
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const DivergenceChart: React.FC<DivergenceChartProps> = ({
  topData,
  bottomData,
  topLabel = "spend",
  bottomLabel = "rev",
  gap = "$500B",
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, width = 280, height = 140 } = useVideoConfig();

  const animationProgress = animate
    ? Math.min(1, (frame - startFrame) / (fps * 1.6))
    : 1;

  const dashOffset = (1 - animationProgress) * 400;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <line x1={10} y1={130} x2={270} y2={130} stroke={colors.muted2} strokeWidth={1} />

      <path d={`M 40 118 Q 110 88 165 50 Q 200 25 258 16 L 258 124 Q 165 126 40 124 Z`} fill={colors.negative} opacity={0.08} />

      {animate ? (
        <polyline points="40,118 110,86 165,48 200,24 258,16" fill="none" stroke={colors.negative} strokeWidth={2.5} strokeDasharray={400} strokeDashoffset={dashOffset} />
      ) : (
        <polyline points="40,118 110,86 165,48 200,24 258,16" fill="none" stroke={colors.negative} strokeWidth={2.5} />
      )}

      {animate ? (
        <polyline points="40,124 110,123 165,122 200,122 258,121" fill="none" stroke={colors.positive} strokeWidth={2} strokeDasharray={400} strokeDashoffset={dashOffset} style={{ animationDelay: "0.2s" }} />
      ) : (
        <polyline points="40,124 110,123 165,122 200,122 258,121" fill="none" stroke={colors.positive} strokeWidth={2} />
      )}

      {animationProgress > 0.5 && (
        <>
          <circle cx={258} cy={16} r={4} fill={colors.negative} />
          <text x={263} y={19} fontSize={8} fill={colors.negative} fontWeight={700}>$695B</text>
          <text x={263} y={124} fontSize={8} fill={colors.positive}>$37B</text>
          <line x1={245} y1={24} x2={245} y2={114} stroke={colors.muted} strokeWidth={1} strokeDasharray="3,3" />
          <text x={237} y={72} textAnchor="end" fontSize={9} fill={colors.negative} fontWeight={700}>{gap}</text>
        </>
      )}
    </svg>
  );
};

export default DivergenceChart;