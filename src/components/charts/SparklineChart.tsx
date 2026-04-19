"use client";

import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";

interface SparklineChartProps {
  data: number[];
  color?: string;
  width?: number;
  height?: number;
  strokeWidth?: number;
  showDot?: boolean;
  gradientFill?: boolean;
  startFrame?: number;
}

export const SparklineChart: React.FC<SparklineChartProps> = ({
  data,
  color = "#00aaff",
  width = 200,
  height = 60,
  strokeWidth = 2,
  showDot = true,
  gradientFill = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = interpolate(
    frame,
    [startFrame, startFrame + fps],
    [0, 1],
    { extrapolateRight: "clamp", easing: Easing.out(Easing.ease) }
  );

  const { pathData, points, minVal, maxVal } = useMemo(() => {
    if (data.length < 2) return { pathData: "", points: [], minVal: 0, maxVal: 1 };

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const padding = 4;

    const pts = data.map((val, i) => ({
      x: padding + (i / (data.length - 1)) * (width - padding * 2),
      y: height - padding - ((val - min) / range) * (height - padding * 2),
    }));

    const path = pts.reduce((acc, pt, i) => {
      if (i === 0) return `M ${pt.x} ${pt.y}`;
      const prev = pts[i - 1];
      const cpx1 = prev.x + (pt.x - prev.x) / 3;
      const cpx2 = pt.x - (pt.x - prev.x) / 3;
      return `${acc} C ${cpx1} ${prev.y}, ${cpx2} ${pt.y}, ${pt.x} ${pt.y}`;
    }, "");

    return { pathData: path, points: pts, minVal: min, maxVal: max };
  }, [data, width, height]);

  const lastPoint = points[points.length - 1];
  const firstPoint = points[0];

  const visiblePoints = Math.floor(points.length * progress);

  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="sparklineGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.4" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
        <clipPath id="sparklineClip">
          <rect x="0" y="0" width={width * progress} height={height} />
        </clipPath>
      </defs>

      {gradientFill && points.length > 1 && (
        <path
          d={`${pathData} L ${lastPoint?.x || 0} ${height} L ${firstPoint?.x || 0} ${height} Z`}
          fill="url(#sparklineGradient)"
          opacity={progress}
        />
      )}

      <path
        d={pathData}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        clipPath="url(#sparklineClip)"
      />

      {showDot && visiblePoints > 0 && lastPoint && progress > 0.8 && (
        <g>
          <circle
            cx={lastPoint.x}
            cy={lastPoint.y}
            r={strokeWidth * 2}
            fill={color}
            opacity={interpolate(progress, [0.8, 0.9], [0, 1])}
          />
          <circle
            cx={lastPoint.x}
            cy={lastPoint.y}
            r={strokeWidth * 4}
            fill="none"
            stroke={color}
            strokeWidth={1}
            opacity={interpolate(progress, [0.8, 0.9], [0, 0.5])}
          />
        </g>
      )}
    </svg>
  );
};

export default SparklineChart;
