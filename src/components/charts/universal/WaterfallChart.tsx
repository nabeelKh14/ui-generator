"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface WaterfallChartProps {
  data: { value: number; label: string; isPositive?: boolean }[];
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const WaterfallChart: React.FC<WaterfallChartProps> = ({
  data,
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, width = 280, height = 140 } = useVideoConfig();

  const maxVal = Math.max(...data.map((d) => Math.abs(d.value)));
  const barWidth = 44;
  const gap = 16;
  const startX = 20;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <line x1={10} y1={130} x2={270} y2={130} stroke={colors.muted2} strokeWidth={1} />

      {data.map((item, i) => {
        const delay = startFrame + i * fps * 0.2;
        const barProgress = animate
          ? interpolate(frame, [delay, delay + fps * 0.5], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) })
          : 1;

        const barHeight = (Math.abs(item.value) / maxVal) * 112;
        const x = startX + i * (barWidth + gap);
        const y = 18 + (112 - barHeight);
        const color = item.isPositive ? colors.positive : colors.negative;

        return (
          <g key={i}>
            <rect x={x} y={y} width={barWidth} height={barHeight * barProgress} rx={4} fill={color} opacity={item.isPositive ? 0.7 : 1} />
            <text x={x + barWidth / 2} y={y - 5} textAnchor="middle" fontSize={8} fill={color} fontWeight={700} opacity={barProgress}>
              ${Math.abs(item.value)}B
            </text>
            <text x={x + barWidth / 2} y={144} textAnchor="middle" fontSize={8} fill={colors.muted}>{item.label}</text>
          </g>
        );
      })}
    </svg>
  );
};

export default WaterfallChart;