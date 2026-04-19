"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface ProportionalBarsProps {
  data: { value: number; label: string }[];
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const ProportionalBars: React.FC<ProportionalBarsProps> = ({
  data,
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, width = 280, height = 140 } = useVideoConfig();

  const maxVal = Math.max(...data.map((d) => d.value));
  const barHeight = 26;
  const gap = 12;
  const maxBarWidth = 256;
  const startY = 16;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {data.map((item, i) => {
        const delay = startFrame + i * fps * 0.2;
        const barProgress = animate
          ? interpolate(frame, [delay, delay + fps * 0.5], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) })
          : 1;

        const barWidth = (item.value / maxVal) * maxBarWidth;
        const y = startY + i * (barHeight + gap);
        const color = i === data.length - 1 ? colors.positive : colors.negative;

        return (
          <g key={i}>
            <rect x={10} y={y} width={barWidth * barProgress} height={barHeight} rx={i === 0 ? 4 : 3} fill={color} opacity={i === 2 ? 0.65 : 1} />
            <text x={260} y={y + 17} textAnchor="end" fontSize={9} fill={i === data.length - 1 ? colors.background : colors.primary} fontWeight={700} opacity={barProgress}>
              ${item.value}B {item.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export default ProportionalBars;