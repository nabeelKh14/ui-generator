"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface WaffleGridProps {
  value: number;
  max?: number;
  rows?: number;
  cols?: number;
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const WaffleGrid: React.FC<WaffleGridProps> = ({
  value,
  max = 100,
  rows = 10,
  cols = 10,
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width = 280, height = 150 } = useVideoConfig();

  const cellSize = 18;
  const gap = 4;
  const startX = 50;
  const startY = 15;
  const totalCells = rows * cols;
  const filledCells = Math.round((value / max) * totalCells);

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {Array.from({ length: totalCells }, (_, i) => {
        const row = Math.floor(i / cols);
        const col = i % cols;
        const delay = startFrame + i * 40;
        const cellProgress = animate
          ? interpolate(frame, [delay, delay + 300], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) })
          : 1;

        const x = startX + col * (cellSize + gap);
        const y = startY + row * (cellSize + gap);
        const filled = i < filledCells;

        return <rect key={i} x={x} y={y} width={cellSize} height={cellSize} rx={3} fill={filled ? colors.positive : colors.negative} opacity={cellProgress * (filled ? 1 : 0.7)} />;
      })}
      <text x={50} y={85} fontSize={9} fill={colors.muted}>■ returned ({filledCells})</text>
      <text x={150} y={85} fontSize={9} fill={colors.negative}>■ no return ({totalCells - filledCells})</text>
    </svg>
  );
};

export default WaffleGrid;