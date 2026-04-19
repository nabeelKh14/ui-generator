"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface ForecastComparisonProps {
  data: { forecast: number; actual: number; label: string; isDashed?: boolean }[];
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const ForecastComparison: React.FC<ForecastComparisonProps> = ({
  data,
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, width = 280, height = 140 } = useVideoConfig();

  const maxVal = Math.max(...data.map((d) => Math.max(d.forecast, d.actual)));
  const barWidth = 44;
  const gap = 30;
  const startX = 20;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <line x1={10} y1={130} x2={270} y2={130} stroke={colors.muted2} strokeWidth={1} />

      {data.map((item, i) => {
        const delay = startFrame + i * fps * 0.2;
        const barProgress = animate
          ? interpolate(frame, [delay, delay + fps * 0.5], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) })
          : 1;

        const forecastHeight = (item.forecast / maxVal) * 114;
        const actualHeight = (item.actual / maxVal) * 114;
        const x = startX + i * (barWidth + gap);

        return (
          <g key={i}>
            <rect x={x} y={16} width={barWidth} height={forecastHeight} rx={4} fill="none" stroke={colors.positive} strokeWidth={2} strokeDasharray={item.isDashed ? "5,3" : undefined} opacity={barProgress} />
            <text x={x + barWidth / 2} y={11} textAnchor="middle" fontSize={8} fill={colors.positive} fontWeight={700} opacity={barProgress}>${item.forecast}T</text>

            <rect x={x} y={16 + 38} width={barWidth} height={actualHeight} rx={4} fill={colors.negative} opacity={0.7 * barProgress} />
            <text x={x + barWidth / 2} y={11 + 38} textAnchor="middle" fontSize={8} fill={colors.negative} fontWeight={700} opacity={barProgress}>${item.actual}B</text>

            <text x={x + barWidth / 2} y={143} textAnchor="middle" fontSize={8} fill={colors.muted}>{item.label}</text>
          </g>
        );
      })}
    </svg>
  );
};

export default ForecastComparison;