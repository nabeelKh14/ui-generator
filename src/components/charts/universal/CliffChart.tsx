"use client";

import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface CliffChartProps {
  riseData: number[];
  fallData: number[];
  peakIndex?: number;
  peakValue?: string;
  fallPercent?: string;
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const CliffChart: React.FC<CliffChartProps> = ({
  riseData,
  fallData,
  peakIndex = 4,
  peakValue = "$555B",
  fallPercent = "−88%",
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, width = 280, height = 140 } = useVideoConfig();

  const animationProgress = animate
    ? Math.min(1, (frame - startFrame) / (fps * 1.6))
    : 1;

  const dashOffset = (1 - animationProgress) * 400;

  const getPoints = (data: number[]) => {
    const maxVal = Math.max(...data);
    const stepX = (width - 40) / (data.length - 1);
    return data.map((v, i) => ({
      x: 20 + i * stepX,
      y: height - 20 - (v / maxVal) * (height - 40),
    }));
  };

  const risePoints = getPoints(riseData);
  const fallPoints = getPoints(fallData);
  const peakX = risePoints[peakIndex]?.x || 100;
  const peakY = risePoints[peakIndex]?.y || 20;

  const pathD = useMemo(() => {
    const pts = risePoints;
    if (pts.length < 2) return "";
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const cpx = (prev.x + curr.x) / 2;
      d += ` Q ${cpx} ${(prev.y + curr.y) / 2} ${curr.x} ${curr.y}`;
    }
    return d;
  }, [risePoints]);

  const fallPathD = useMemo(() => {
    const pts = fallPoints;
    if (pts.length < 2) return "";
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const cpx = (prev.x + curr.x) / 2;
      d += ` Q ${cpx} ${(prev.y + curr.y) / 2} ${curr.x} ${curr.y}`;
    }
    return d;
  }, [fallPoints]);

  const greenAreaPath = `M ${risePoints[0]?.x || 20} ${height - 20} Q 65 ${height - 50} 110 ${height - 85} Q ${135} ${height - 110} ${peakX} ${peakY} L ${peakX} ${height - 20} L ${risePoints[0]?.x || 20} ${height - 20} Z`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <line x1={10} y1={height - 20} x2={width - 10} y2={height - 20} stroke={colors.muted2} strokeWidth={1} />

      <path d={greenAreaPath} fill={colors.positive} opacity={0.08 * animationProgress} />

      {animate ? (
        <path d={pathD} fill="none" stroke={colors.positive} strokeWidth={2.5} strokeDasharray={400} strokeDashoffset={dashOffset} />
      ) : (
        <path d={pathD} fill="none" stroke={colors.positive} strokeWidth={2.5} />
      )}

      <path d={`M ${peakX} ${peakY} Q ${peakX + 25} ${peakY + 40} ${peakX + 50} ${peakY + 70} Q ${peakX + 75} ${peakY + 95} ${width - 25} ${height - 25} L ${width - 25} ${height - 20} L ${peakX} ${height - 20} Z`} fill={colors.negative} opacity={0.1 * animationProgress} />

      {animate ? (
        <path d={fallPathD} fill="none" stroke={colors.negative} strokeWidth={2.5} strokeDasharray={400} strokeDashoffset={dashOffset > 200 ? dashOffset - 200 : 0} />
      ) : (
        <path d={fallPathD} fill="none" stroke={colors.negative} strokeWidth={2.5} />
      )}

      {animationProgress > 0.5 && (
        <>
          <circle cx={peakX} cy={peakY} r={5} fill={colors.negative} opacity={animationProgress} />
          <text x={peakX} y={peakY - 8} textAnchor="middle" fill={colors.negative} fontSize={9} fontWeight={700} opacity={animationProgress}>
            {peakValue}
          </text>
          <rect x={peakX + 35} y={peakY + 35} width={38} height={17} rx={3} fill={colors.negative} opacity={animationProgress} />
          <text x={peakX + 54} y={peakY + 47} textAnchor="middle" fill="white" fontSize={8} fontWeight={700} opacity={animationProgress}>
            {fallPercent}
          </text>
        </>
      )}

      <text x={14} y={height - 6} fontSize={8} fill={colors.muted}>
        2022
      </text>
      <text x={width - 14} y={height - 6} textAnchor="end" fontSize={8} fill={colors.muted}>
        2024
      </text>
    </svg>
  );
};

export default CliffChart;