"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface AreaChartProps {
  data: number[];
  showLine?: boolean;
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const AreaChart: React.FC<AreaChartProps> = ({
  data,
  showLine = true,
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width = 280, height = 140 } = useVideoConfig();

  if (!data || data.length < 2) return null;

  const animationProgress = animate ? Math.min(1, (frame - startFrame) / 800) : 1;
  const dashOffset = (1 - animationProgress) * 400;

  const maxVal = Math.max(...data);
  const points = data.map((v, i) => ({
    x: 20 + (i / (data.length - 1)) * (width - 40),
    y: height - 20 - (v / maxVal) * (height - 40),
  }));

  const pathD = points.reduce((d, pt, i) => d + (i === 0 ? `M ${pt.x} ${pt.y}` : ` L ${pt.x} ${pt.y}`), "");
  const areaD = pathD + ` L ${width - 20} ${height - 20} L 20 ${height - 20} Z`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <line x1={20} y1={height - 20} x2={width - 20} y2={height - 20} stroke={colors.muted2} strokeWidth={1} />
      <path d={areaD} fill={colors.positive} opacity={0.15 * animationProgress} />
      {showLine && (
        <path d={pathD} fill="none" stroke={colors.positive} strokeWidth={2.5} strokeDasharray={400} strokeDashoffset={dashOffset} opacity={animationProgress} />
      )}
    </svg>
  );
};

export default AreaChart;