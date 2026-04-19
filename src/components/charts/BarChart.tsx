"use client";

import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";

interface BarChartProps {
  data: number[];
  labels?: string[];
  colors?: string[];
  showValues?: boolean;
  barWidth?: number;
  animationDelay?: number;
  startFrame?: number;
  height?: number;
}

const DEFAULT_COLORS = [
  "#00aaff",
  "#00ddaa",
  "#ffcc00",
  "#ff6b6b",
  "#a855f7",
  "#06b6d4",
  "#f97316",
  "#ec4899",
];

export const BarChart: React.FC<BarChartProps> = ({
  data,
  labels = [],
  colors,
  showValues = true,
  barWidth = 40,
  animationDelay = 5,
  startFrame = 0,
  height = 200,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const maxVal = useMemo(() => Math.max(...data), [data]);
  const barColors = colors || DEFAULT_COLORS;

  const bars = useMemo(() => {
    const totalWidth = data.length * (barWidth + 20);
    const startX = 0;
    return data.map((val, i) => ({
      value: val,
      label: labels[i] || "",
      color: barColors[i % barColors.length],
      x: startX + i * (barWidth + 20),
      height: (val / maxVal) * (height - 40),
      delay: startFrame + i * animationDelay,
    }));
  }, [data, labels, barColors, barWidth, maxVal, height, animationDelay, startFrame]);

  return (
    <svg
      width={data.length * (barWidth + 20)}
      height={height}
      style={{ overflow: "visible" }}
    >
      {bars.map((bar, i) => {
        const barProgress = interpolate(
          frame,
          [bar.delay, bar.delay + fps * 0.5],
          [0, 1],
          { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) }
        );

        const currentHeight = bar.height * barProgress;
        const y = height - 30 - currentHeight;

        return (
          <g key={i}>
            <rect
              x={bar.x + 10}
              y={y}
              width={barWidth}
              height={currentHeight}
              fill={bar.color}
              rx={4}
              opacity={interpolate(barProgress, [0, 0.3], [0.3, 1])}
            />

            {bar.label && (
              <text
                x={bar.x + 10 + barWidth / 2}
                y={height - 8}
                textAnchor="middle"
                fill="#888"
                fontSize={12}
                fontFamily="sans-serif"
                opacity={barProgress}
              >
                {bar.label}
              </text>
            )}

            {showValues && barProgress > 0.8 && (
              <text
                x={bar.x + 10 + barWidth / 2}
                y={y - 8}
                textAnchor="middle"
                fill={bar.color}
                fontSize={14}
                fontFamily="sans-serif"
                fontWeight="bold"
                opacity={interpolate(barProgress, [0.8, 1], [0, 1])}
              >
                {bar.value}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

export default BarChart;
