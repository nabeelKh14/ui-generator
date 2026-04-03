import React from "react";
import { useCurrentFrame, useVideoConfig, spring } from "remotion";

interface AnimatedLineProps {
  points: { x: number; y: number }[];
  color: string;
  width: number;
  height: number;
  delay?: number;
  dashed?: boolean;
  strokeWidth?: number;
  marginLeft?: number;
  marginRight?: number;
  marginTop?: number;
  marginBottom?: number;
}

export const AnimatedLine: React.FC<AnimatedLineProps> = ({
  points,
  color,
  width,
  height,
  delay = 0,
  dashed = false,
  strokeWidth = 3,
  marginLeft = 0,
  marginRight = 0,
  marginTop = 0,
  marginBottom = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 20, stiffness: 60 },
  });

  const innerWidth = width - marginLeft - marginRight;
  const innerHeight = height - marginTop - marginBottom;
  const visiblePoints = Math.max(2, Math.floor(points.length * progress));
  const slice = points.slice(0, visiblePoints);

  const toSVG = (p: { x: number; y: number }) =>
    `${marginLeft + p.x * innerWidth},${marginTop + (1 - p.y) * innerHeight}`;

  const d = slice.map((p, i) => `${i === 0 ? "M" : "L"} ${toSVG(p)}`).join(" ");

  return (
    <path
      d={d}
      stroke={color}
      strokeWidth={strokeWidth}
      fill="none"
      strokeDasharray={dashed ? "8 6" : undefined}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
};
