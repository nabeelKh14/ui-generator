"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { ChartColors, defaultColors } from "./index";

interface DominoItem {
  id: string;
  label: string;
  sublabel: string;
  isBreak?: boolean;
}

interface DominoChainProps {
  items?: DominoItem[];
  colors?: ChartColors;
  animate?: boolean;
  startFrame?: number;
}

export const DominoChain: React.FC<DominoChainProps> = ({
  items = [],
  colors = defaultColors,
  animate = true,
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { width = 280, height = 150 } = useVideoConfig();

  const defaultItems: DominoItem[] = [
    { id: "1", label: "OpenAI", sublabel: "can't pay" },
    { id: "2", label: "Oracle", sublabel: "cuts" },
    { id: "3", label: "Nvidia", sublabel: "drops" },
    { id: "BREAK", label: "BREAK", sublabel: "", isBreak: true },
  ];

  const chainItems = items.length > 0 ? items : defaultItems;
  const boxWidths = [58, 58, 52, 44];
  const startX = [6, 84, 162, 234];

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {chainItems.map((item, i) => {
        const delay = startFrame + i * 300;
        const itemProgress = animate ? interpolate(frame, [delay, delay + 400], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) }) : 1;

        const boxWidth = boxWidths[i] || 50;
        const x = startX[i] || i * 70;

        return (
          <g key={item.id}>
            <rect x={x} y={50} width={boxWidth} height={50} rx={5} fill={item.isBreak ? colors.negative : "rgba(255,255,255,0.03)"} stroke={colors.negative} strokeWidth={1.5} opacity={itemProgress} />
            <circle cx={x + 12} cy={63} r={8} fill={colors.negative} opacity={itemProgress} />
            <text x={x + 12} y={67} textAnchor="middle" fontSize={7} fill={colors.primary} fontWeight={700} opacity={itemProgress}>{item.id}</text>
            <text x={x + boxWidth / 2} y={77} textAnchor="middle" fontSize={8} fill={colors.primary} opacity={itemProgress}>{item.label}</text>
            <text x={x + boxWidth / 2} y={89} textAnchor="middle" fontSize={7} fill={colors.negative} opacity={itemProgress}>{item.sublabel}</text>
            {i < chainItems.length - 1 && <text x={x + boxWidth + 6} y={78} fontSize={14} fill={colors.negative} fontWeight={700} opacity={itemProgress}>→</text>}
          </g>
        );
      })}
    </svg>
  );
};

export default DominoChain;