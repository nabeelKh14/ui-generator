"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface SparklineChartProps {
  data: number[];
  showArea?: boolean;
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const SparklineChart: React.FC<SparklineChartProps> = ({
  data,
  showArea = true,
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width = 280, height = 80 } = useVideoConfig();

  if (!data || data.length < 2) return null;

  const animationProgress = animate ? Math.min(1, (frame - startFrame) / 600) : 1;
  const dashOffset = (1 - animationProgress) * 400;

  const maxVal = Math.max(...data);
  const minVal = Math.min(...data);
  const range = maxVal - minVal || 1;

  const points = data.map((v, i) => ({
    x: 10 + (i / (data.length - 1)) * (width - 20),
    y: height - 10 - ((v - minVal) / range) * (height - 20),
  }));

  const pathD = points.reduce((d, pt, i) => d + (i === 0 ? `M ${pt.x} ${pt.y}` : ` L ${pt.x} ${pt.y}`), "");
  const areaD = pathD + ` L ${width - 10} ${height - 10} L 10 ${height - 10} Z`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {showArea && <path d={areaD} fill={colors.positive} opacity={0.1 * animationProgress} />}
      <path d={pathD} fill="none" stroke={colors.positive} strokeWidth={2} strokeDasharray={400} strokeDashoffset={dashOffset} opacity={animationProgress} />
    </svg>
  );
};

export default SparklineChart;