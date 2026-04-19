"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface BubbleItem {
  label: string;
  sublabel1: string;
  sublabel2?: string;
  r: number;
  isDashed?: boolean;
}

interface BubbleChartProps {
  bubbles?: BubbleItem[];
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const BubbleChart: React.FC<BubbleChartProps> = ({
  bubbles = [],
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width = 280, height = 150 } = useVideoConfig();

  const defaultBubbles: BubbleItem[] = [
    { label: "$13T", sublabel1: "McKinsey", sublabel2: "forecast", r: 62, isDashed: true },
    { label: "$695B", sublabel1: "spent", r: 26 },
    { label: "$37B", sublabel1: "actual", r: 6 },
  ];

  const chartBubbles = bubbles.length > 0 ? bubbles : defaultBubbles;
  const positions = [{ cx: 100, cy: 75 }, { cx: 210, cy: 62 }, { cx: 210, cy: 120 }];

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {chartBubbles.map((bubble, i) => {
        const delay = startFrame + i * 300;
        const bubbleProgress = animate ? interpolate(frame, [delay, delay + 500], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) }) : 1;
        const pos = positions[i] || { cx: 100, cy: 75 };

        return (
          <g key={i}>
            <circle cx={pos.cx} cy={pos.cy} r={bubble.r} fill={colors.background} fillOpacity={i === 1 ? 0.15 : 0} stroke={bubble.isDashed ? colors.positive : colors.negative} strokeWidth={bubble.isDashed ? 2 : 1.5} strokeDasharray={bubble.isDashed ? "7,4" : undefined} opacity={bubbleProgress} />
            <text x={pos.cx} y={pos.cy + (i === 0 ? -7 : -3)} textAnchor="middle" fontSize={i === 0 ? 13 : 10} fill={bubble.isDashed ? colors.positive : colors.negative} fontWeight={700} opacity={bubbleProgress}>{bubble.label}</text>
            <text x={pos.cx} y={pos.cy + (i === 0 ? 9 : 11)} textAnchor="middle" fontSize={8} fill={colors.muted} opacity={bubbleProgress}>{bubble.sublabel1}{bubble.sublabel2 ? ` ${bubble.sublabel2}` : ""}</text>
          </g>
        );
      })}
    </svg>
  );
};

export default BubbleChart;