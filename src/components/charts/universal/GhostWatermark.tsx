"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface GhostCard {
  value: string;
  label?: string;
  isAccent?: boolean;
}

interface GhostWatermarkProps {
  ghostPath?: string;
  cards?: GhostCard[];
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const GhostWatermark: React.FC<GhostWatermarkProps> = ({
  ghostPath,
  cards = [],
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width = 280, height = 150 } = useVideoConfig();

  const animationProgress = animate ? Math.min(1, (frame - startFrame) / 800) : 1;
  const defaultPath = "M 12 130 Q 65 108 115 70 Q 160 38 190 18 M 190 18 Q 210 50 230 90 Q 248 118 268 130";

  const defaultCards: GhostCard[] = [
    { value: "$3.4T", label: "" },
    { value: "$695B", label: "spent" },
    { value: "$37B", label: "earned", isAccent: true },
  ];

  const cardData = cards.length > 0 ? cards : defaultCards;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <path d={ghostPath || defaultPath} fill="none" stroke={colors.negative} strokeWidth={3} opacity={0.06 * animationProgress} />
      <path d={`${ghostPath || defaultPath} L 268 140 L 12 140 Z`} fill={colors.negative} opacity={0.025 * animationProgress} />

      {cardData.map((card, i) => {
        const delay = startFrame + 400 + i * 200;
        const cardProgress = animate ? interpolate(frame, [delay, delay + 400], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) }) : 1;

        return (
          <g key={i}>
            <rect x={148 - (i === 0 ? 0 : i === 1 ? 65 : 65)} y={18 + i * 16} width={i === 0 ? 88 : 80} height={i === 0 ? 36 : 30} rx={i === 0 ? 6 : 5} fill={i === 2 ? colors.positive : colors.background} stroke={card.isAccent ? colors.positive : colors.negative} strokeWidth={1.5} opacity={cardProgress} />
            <text x={148 + 44 - (i === 0 ? 0 : i === 1 ? 40 : 40)} y={42 + i * 16} textAnchor="middle" fontSize={i === 0 ? 13 : 12} fill={card.isAccent ? colors.background : colors.negative} fontWeight={700} opacity={cardProgress}>{card.value}</text>
          </g>
        );
      })}
    </svg>
  );
};

export default GhostWatermark;