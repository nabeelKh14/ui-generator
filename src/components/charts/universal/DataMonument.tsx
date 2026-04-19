"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface MonumentRow {
  value: string;
  label: string;
}

interface DataMonumentProps {
  data?: MonumentRow[];
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const DataMonument: React.FC<DataMonumentProps> = ({
  data = [],
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width = 280, height = 150 } = useVideoConfig();

  const defaultData: MonumentRow[] = [
    { value: "$695B", label: "spent" },
    { value: "$500B", label: "hole" },
    { value: "$100B", label: "financing" },
    { value: "$37B", label: "earned" },
  ];

  const monumentData = data.length > 0 ? data : defaultData;
  const startY = 36;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <path d="M 220 140 Q 240 80 250 40 Q 258 14 262 6" fill="none" stroke={colors.negative} strokeWidth={2} opacity={0.05} />
      <line x1={10} y1={8} x2={270} y2={8} stroke={colors.negative} strokeWidth={1} opacity={0.12} />

      {monumentData.map((row, i) => {
        const delay = startFrame + i * 200;
        const rowProgress = animate ? interpolate(frame, [delay, delay + 400], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) }) : 1;
        const y = startY + i * 38;
        const color = i === monumentData.length - 1 ? colors.positive : colors.negative;

        return (
          <g key={i}>
            <line x1={10} y1={y - 10} x2={270} y2={y - 10} stroke={i === 1 ? "#D4A574" : colors.negative} strokeWidth={1} opacity={0.12 * rowProgress} />
            <text x={14} y={y} fontSize={26} fill={color} fontWeight={700} opacity={rowProgress}>{row.value}</text>
            <text x={160} y={y - 4} fontSize={9} fill={colors.muted} opacity={rowProgress}>{row.label}</text>
          </g>
        );
      })}
    </svg>
  );
};

export default DataMonument;