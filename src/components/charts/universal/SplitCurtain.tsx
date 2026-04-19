"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface SplitCurtainProps {
  bottomText?: string;
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const SplitCurtain: React.FC<SplitCurtainProps> = ({
  bottomText = "Still waiting on it.",
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width = 280, height = 150 } = useVideoConfig();

  const animationProgress = animate ? Math.min(1, (frame - startFrame) / 800) : 1;
  const curtainY = interpolate(animationProgress, [0, 1], [0, 80], { extrapolateRight: "clamp" });

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <rect x={0} y={0} width={width} height={80} fill={colors.surface} />
      <polyline points="20,70 60,56 100,38 140,22 180,12 220,8" fill="none" stroke={colors.negative} strokeWidth={2.5} />
      <polyline points="20,74 60,73 100,73 140,72 180,72 220,72" fill="none" stroke={colors.positive} strokeWidth={2} />
      <text x={14} y={20} fontSize={10} fill={colors.primary} fontWeight={700}>AI spend</text>
      <text x={14} y={68} fontSize={9} fill={colors.positive}>revenue</text>

      <rect x={0} y={80} width={width} height={70} fill={colors.background} />
      <rect x={0} y={80} width={width} height={curtainY} fill={colors.background} opacity={0.9} />
      <text x={140} y={108} textAnchor="middle" fontSize={10} fill={colors.muted} fontStyle="italic">The answer arrived in Q4.</text>
      <text x={140} y={132} textAnchor="middle" fontSize={14} fill={colors.negative} fontWeight={700}>{bottomText}</text>
    </svg>
  );
};

export default SplitCurtain;