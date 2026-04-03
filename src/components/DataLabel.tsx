import React from "react";
import { useCurrentFrame, useVideoConfig, spring } from "remotion";

interface DataLabelProps {
  x: number;
  y: number;
  text: string;
  color: string;
  delay?: number;
  fontSize?: number;
  fontWeight?: number;
  textAnchor?: "start" | "middle" | "end";
}

export const DataLabel: React.FC<DataLabelProps> = ({
  x,
  y,
  text,
  color,
  delay = 0,
  fontSize = 26,
  fontWeight = 800,
  textAnchor = "start",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame: frame - delay,
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  const opacity = Math.min(1, Math.max(0, (frame - delay) / 12));

  return (
    <text
      x={x}
      y={y}
      textAnchor={textAnchor}
      style={{
        fontFamily: "Inter, sans-serif",
        fontSize,
        fontWeight,
        transform: `scale(${scale})`,
        transformOrigin: `${x}px ${y}px`,
      }}
      fill={color}
      opacity={opacity}
    >
      {text}
    </text>
  );
};
