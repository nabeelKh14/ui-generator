"use client";

import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";

interface ScatterPoint {
  x: number;
  y: number;
  label?: string;
}

interface ScatterPlotProps {
  data: ScatterPoint[];
  colors?: string[];
  pointSize?: number;
  showLabels?: boolean;
  width?: number;
  height?: number;
  animationDelay?: number;
  startFrame?: number;
}

const DEFAULT_COLOR = "#00aaff";

export const ScatterPlot: React.FC<ScatterPlotProps> = ({
  data,
  colors,
  pointSize = 8,
  showLabels = true,
  width = 300,
  height = 200,
  animationDelay = 3,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { xMax, yMax, xMin, yMin, points } = useMemo(() => {
    const xVals = data.map(p => p.x);
    const yVals = data.map(p => p.y);
    const xm = Math.max(...xVals);
    const ym = Math.max(...yVals);
    const xmi = Math.min(...xVals);
    const ymi = Math.min(...yVals);
    return {
      xMax: xm,
      yMax: ym,
      xMin: xmi,
      yMin: ymi,
      points: data.map((p, i) => ({
        ...p,
        color: colors?.[i] || DEFAULT_COLOR,
        delay: startFrame + i * animationDelay,
      })),
    };
  }, [data, colors, animationDelay, startFrame]);

  const normalizeX = (val: number) => ((val - xMin) / (xMax - xMin || 1)) * (width - 60) + 30;
  const normalizeY = (val: number) => height - 30 - ((val - yMin) / (yMax - yMin || 1)) * (height - 60);

  return (
    <svg width={width} height={height} style={{ overflow: "visible" }}>
      <line x1={30} y1={height - 30} x2={width - 10} y2={height - 30} stroke="#333" strokeWidth={1} />
      <line x1={30} y1={height - 30} x2={30} y2={10} stroke="#333" strokeWidth={1} />

      {points.map((point, i) => {
        const pointProgress = interpolate(
          frame,
          [point.delay, point.delay + fps * 0.3],
          [0, 1],
          { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) }
        );

        if (pointProgress < 0.01) return null;

        const cx = normalizeX(point.x);
        const cy = normalizeY(point.y);
        const currentSize = pointSize * pointProgress;

        return (
          <g key={i}>
            <circle
              cx={cx}
              cy={cy}
              r={currentSize}
              fill={point.color}
              opacity={interpolate(pointProgress, [0, 0.3], [0.3, 1])}
              stroke="#fff"
              strokeWidth={1}
            />
            {showLabels && point.label && pointProgress > 0.8 && (
              <text
                x={cx + 12}
                y={cy + 4}
                fill="#888"
                fontSize={10}
                fontFamily="sans-serif"
                opacity={pointProgress}
              >
                {point.label}
              </text>
            )}
          </g>
        );
      })}

      <text x={width / 2} y={height - 5} textAnchor="middle" fill="#666" fontSize={10} fontFamily="sans-serif">
        X
      </text>
      <text x={10} y={height / 2} textAnchor="middle" fill="#666" fontSize={10} fontFamily="sans-serif" transform={`rotate(-90, 10, ${height / 2})`}>
        Y
      </text>
    </svg>
  );
};

export default ScatterPlot;