"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface RaceChartProps {
  forecasts: number[][];
  burnLine: number[];
  todayIndex?: number;
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const RaceChart: React.FC<RaceChartProps> = ({
  forecasts,
  burnLine,
  todayIndex = 3,
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width = 280, height = 140 } = useVideoConfig();

  const animationProgress = animate
    ? Math.min(1, (frame - startFrame) / 160)
    : 1;

  const dashOffset = (1 - animationProgress) * 400;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <line x1={10} y1={130} x2={270} y2={130} stroke={colors.muted2} strokeWidth={1} />
      <line x1={90} y1={10} x2={90} y2={130} stroke={colors.negative} strokeWidth={1} strokeDasharray="3,3" />
      <text x={90} y={8} textAnchor="middle" fontSize={7} fill={colors.negative} fontWeight={700}>TODAY</text>

      {forecasts.map((data, idx) => (
        <path
          key={idx}
          d={`M 20 ${height - 25 - idx * 2} Q 90 ${height - 30 - idx * 3} 150 ${height - 60 - idx * 10} Q 200 ${height - 90 - idx * 15} 258 ${height - 112 - idx * 18}`}
          fill="none"
          stroke={idx === 0 ? colors.positive : colors.negative}
          strokeWidth={idx === 0 ? 2.5 : 2}
          strokeDasharray={idx === 1 ? "4,3,400" : "400"}
          strokeDashoffset={dashOffset}
        />
      ))}

      <path d={`M 20 126 Q 90 122 150 108 Q 200 96 258 92`} fill="none" stroke={colors.positive} strokeWidth={1.5} strokeDasharray="4,3,400" strokeDashoffset={dashOffset} />

      <text x={262} y={20} fontSize={8} fill={colors.positive} fontWeight={700}>$13T</text>
      <text x={262} y={91} fontSize={8} fill={colors.positive}>$1T</text>
      <text x={262} y={100} fontSize={8} fill={colors.negative}>burn</text>
    </svg>
  );
};

export default RaceChart;