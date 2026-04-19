"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface DonutRingProps {
  value: number;
  max?: number;
  label?: string;
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const DonutRing: React.FC<DonutRingProps> = ({
  value,
  max = 100,
  label = "returned",
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width = 280, height = 150 } = useVideoConfig();

  const radius = 55;
  const strokeWidth = 18;
  const circumference = 2 * Math.PI * radius;
  const centerX = width / 2;
  const centerY = height / 2 - 10;

  const animationProgress = animate ? Math.min(1, (frame - startFrame) / 150) : 1;
  const fillProgress = (value / max) * circumference;
  const dashOffset = circumference - (fillProgress * animationProgress);

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <circle cx={centerX} cy={centerY} r={radius} fill="none" stroke={colors.surface} strokeWidth={strokeWidth} />
      <circle cx={centerX} cy={centerY} r={radius} fill="none" stroke={colors.negative} strokeWidth={strokeWidth} strokeDasharray={circumference} strokeDashoffset={dashOffset} transform={`rotate(-90 ${centerX} ${centerY})`} />

      <text x={centerX} y={centerY - 5} textAnchor="middle" fontSize={22} fill={colors.negative} fontWeight={700}>{value.toFixed(1)}%</text>
      <text x={centerX} y={centerY + 13} textAnchor="middle" fontSize={9} fill={colors.muted}>{label}</text>
      <text x={centerX} y={centerY + 40} textAnchor="middle" fontSize={9} fill={colors.muted}>{max - value}% = no return</text>
    </svg>
  );
};

export default DonutRing;