"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface HalfCircleGaugeProps {
  value: number;
  max?: number;
  label?: string;
  unit?: string;
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const HalfCircleGauge: React.FC<HalfCircleGaugeProps> = ({
  value,
  max = 100,
  label = "per dollar returned",
  unit = "¢",
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width = 280, height = 150 } = useVideoConfig();

  const arcRadius = 100;
  const centerX = width / 2;
  const centerY = height - 20;
  const arcWidth = 20;
  const arcLength = Math.PI * arcRadius;

  const animationProgress = animate ? Math.min(1, (frame - startFrame) / 150) : 1;
  const fillProgress = (value / max) * arcLength;
  const dashOffset = arcLength - (fillProgress * animationProgress);

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <path d={`M ${centerX - arcRadius} ${centerY} A ${arcRadius} ${arcRadius} 0 0 1 ${centerX + arcRadius} ${centerY}`} fill="none" stroke={colors.surface} strokeWidth={arcWidth} strokeLinecap="round" />
      <path d={`M ${centerX - arcRadius} ${centerY} A ${arcRadius} ${arcRadius} 0 0 1 ${centerX + arcRadius} ${centerY}`} fill="none" stroke={colors.negative} strokeWidth={arcWidth} strokeLinecap="round" strokeDasharray={arcLength} strokeDashoffset={dashOffset} />

      <text x={centerX} y={centerY - 32} textAnchor="middle" fontSize={28} fill={colors.negative} fontWeight={700}>{value.toFixed(1)}{unit}</text>
      <text x={centerX} y={centerY - 12} textAnchor="middle" fontSize={10} fill={colors.muted}>{label}</text>
      <text x={centerX - arcRadius + 8} y={centerY + 18} textAnchor="middle" fontSize={8} fill={colors.muted2}>0</text>
      <text x={centerX + arcRadius - 8} y={centerY + 18} textAnchor="middle" fontSize={8} fill={colors.muted2}>100%</text>
    </svg>
  );
};

export default HalfCircleGauge;