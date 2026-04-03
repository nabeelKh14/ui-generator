import React from "react";
import { useCurrentFrame, useVideoConfig, spring } from "remotion";
import { colors } from "../design-system/tokens";

interface AnnotationProps {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  label: string;
  delay?: number;
  color?: string;
  curveOffset?: number;
}

export const Annotation: React.FC<AnnotationProps> = ({
  fromX,
  fromY,
  toX,
  toY,
  label,
  delay = 0,
  color = colors.redAccent,
  curveOffset = 40,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: frame - delay,
    fps,
    config: { damping: 22, stiffness: 120 },
  });

  const opacity = Math.min(1, Math.max(0, progress));
  const midX = (fromX + toX) / 2 + curveOffset;
  const midY = (fromY + toY) / 2 - curveOffset;

  const pathD = `M ${fromX} ${fromY} Q ${midX} ${midY} ${toX} ${toY}`;

  return (
    <g opacity={opacity}>
      {/* Curved arrow path */}
      <path
        d={pathD}
        stroke={color}
        strokeWidth={2}
        fill="none"
        markerEnd="url(#arrowhead-red)"
      />

      {/* Label */}
      <text
        x={toX + 6}
        y={toY - 8}
        style={{
          fontFamily: "Inter, sans-serif",
          fontSize: 13,
          fontWeight: 600,
        }}
        fill={color}
      >
        {label}
      </text>
    </g>
  );
};

export const ArrowMarker: React.FC = () => (
  <defs>
    <marker
      id="arrowhead-red"
      markerWidth="10"
      markerHeight="7"
      refX="9"
      refY="3.5"
      orient="auto"
    >
      <polygon points="0 0, 10 3.5, 0 7" fill={colors.redAccent} />
    </marker>
    <marker
      id="arrowhead-blue"
      markerWidth="10"
      markerHeight="7"
      refX="9"
      refY="3.5"
      orient="auto"
    >
      <polygon points="0 0, 10 3.5, 0 7" fill={colors.blueData} />
    </marker>
    <marker
      id="arrowhead-gray"
      markerWidth="10"
      markerHeight="7"
      refX="9"
      refY="3.5"
      orient="auto"
    >
      <polygon points="0 0, 10 3.5, 0 7" fill={colors.grayLine} />
    </marker>
  </defs>
);
