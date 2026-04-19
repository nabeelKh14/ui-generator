"use client";

import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";

interface PieChartProps {
  data: number[];
  labels?: string[];
  colors?: string[];
  showValues?: boolean;
  size?: number;
  animationDelay?: number;
  startFrame?: number;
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

export const PieChart: React.FC<PieChartProps> = ({
  data,
  labels = [],
  colors,
  showValues = true,
  size = 200,
  animationDelay = 5,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const total = useMemo(() => data.reduce((a, b) => a + b, 0), [data]);
  const pieColors = colors || DEFAULT_COLORS;

  const slices = useMemo(() => {
    const sliceData: Array<{
      value: number;
      label: string;
      percentage: number;
      startAngle: number;
      endAngle: number;
      color: string;
      delay: number;
    }> = [];
    
    let currentAngle = 0;
    for (let i = 0; i < data.length; i++) {
      const val = data[i];
      const percentage = (val / total) * 100;
      const angle = (val / total) * 360;
      const startAngle = currentAngle;
      currentAngle += angle;
      sliceData.push({
        value: val,
        label: labels[i] || "",
        percentage,
        startAngle,
        endAngle: currentAngle,
        color: pieColors[i % pieColors.length],
        delay: startFrame + i * animationDelay,
      });
    }
    return sliceData;
  }, [data, labels, pieColors, total, animationDelay, startFrame]);

  const describeArc = (centerX: number, centerY: number, radius: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(centerX, centerY, radius, endAngle - 1);
    const end = polarToCartesian(centerX, centerY, radius, startAngle);
    const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;
    return `M ${centerX} ${centerY} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 0 ${end.x} ${end.y} Z`;
  };

  const polarToCartesian = (cx: number, cy: number, radius: number, angle: number) => {
    const rad = ((angle - 90) * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  };

  return (
    <svg width={size} height={size} style={{ overflow: "visible" }}>
      {slices.map((slice, i) => {
        const sliceProgress = interpolate(
          frame,
          [slice.delay, slice.delay + fps * 0.5],
          [0, 1],
          { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) }
        );

        if (sliceProgress < 0.01) return null;

        const radius = (size / 2 - 20) * sliceProgress;
        const path = describeArc(size / 2, size / 2, radius, slice.startAngle, slice.endAngle);

        return (
          <g key={i}>
            <path
              d={path}
              fill={slice.color}
              opacity={interpolate(sliceProgress, [0, 0.3], [0.3, 1])}
              stroke="#1a1a2e"
              strokeWidth={2}
            />
            {showValues && sliceProgress > 0.8 && (
              <>
                <text
                  x={size / 2 + (radius * 0.6) * Math.cos(((slice.startAngle + slice.endAngle) / 2 - 90) * Math.PI / 180)}
                  y={size / 2 + (radius * 0.6) * Math.sin(((slice.startAngle + slice.endAngle) / 2 - 90) * Math.PI / 180)}
                  textAnchor="middle"
                  fill="#fff"
                  fontSize={12}
                  fontFamily="sans-serif"
                  fontWeight="bold"
                  opacity={sliceProgress}
                >
                  {slice.percentage.toFixed(1)}%
                </text>
                {slice.label && (
                  <text
                    x={size / 2 + (radius * 0.85) * Math.cos(((slice.startAngle + slice.endAngle) / 2 - 90) * Math.PI / 180)}
                    y={size / 2 + (radius * 0.85) * Math.sin(((slice.startAngle + slice.endAngle) / 2 - 90) * Math.PI / 180) + 16}
                    textAnchor="middle"
                    fill="#888"
                    fontSize={10}
                    fontFamily="sans-serif"
                    opacity={sliceProgress}
                  >
                    {slice.label}
                  </text>
                )}
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
};

export default PieChart;