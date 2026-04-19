"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface BarChartProps {
  data: number[];
  labels?: string[];
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const BarChart: React.FC<BarChartProps> = ({
  data,
  labels = [],
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, width = 280, height = 140 } = useVideoConfig();

  if (!data || data.length === 0) return null;

  const maxVal = Math.max(...data);
  const barWidth = 40;
  const gap = 20;
  const startX = 10;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <line x1={10} y1={height - 20} x2={width - 10} y2={height - 20} stroke={colors.muted2} strokeWidth={1} />

      {data.map((value, i) => {
        const delay = startFrame + i * fps * 0.3;
        const barProgress = animate
          ? interpolate(frame, [delay, delay + fps * 0.4], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) })
          : 1;

        const barHeight = (value / maxVal) * (height - 40);
        const x = startX + i * (barWidth + gap);
        const y = height - 20 - barHeight;

        return (
          <g key={i}>
            <rect x={x} y={y} width={barWidth} height={barHeight * barProgress} rx={4} fill={colors.negative} opacity={0.8 * barProgress} />
            {labels[i] && (
              <text x={x + barWidth / 2} y={height - 5} textAnchor="middle" fontSize={9} fill={colors.muted} opacity={barProgress}>
                {labels[i]}
              </text>
            )}
            <text x={x + barWidth / 2} y={y - 5} textAnchor="middle" fontSize={10} fill={colors.primary} fontWeight={700} opacity={barProgress}>
              {value}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export default BarChart;