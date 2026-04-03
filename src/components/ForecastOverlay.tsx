import React from "react";
import { useCurrentFrame } from "remotion";
import { colors } from "../design-system/tokens";

interface ForecastOverlayProps {
  x: number;
  y: number;
  width: number;
  height: number;
  label?: string;
  delay?: number;
  dashedLineX?: number;
}

export const ForecastOverlay: React.FC<ForecastOverlayProps> = ({
  x,
  y,
  width,
  height,
  label = "Forecast",
  delay = 0,
  dashedLineX,
}) => {
  const frame = useCurrentFrame();
  const opacity = Math.min(1, Math.max(0, (frame - delay) / 20));

  return (
    <g opacity={opacity}>
      {/* Shaded forecast region */}
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={colors.bgHighlight}
        rx={4}
      />

      {/* Dashed boundary line */}
      {dashedLineX !== undefined && (
        <line
          x1={dashedLineX}
          y1={y}
          x2={dashedLineX}
          y2={y + height}
          stroke={colors.grayLine}
          strokeWidth={2}
          strokeDasharray="8 6"
        />
      )}

      {/* Forecast label */}
      {label && (
        <text
          x={x + width / 2}
          y={y + 20}
          textAnchor="middle"
          style={{
            fontFamily: "Inter, sans-serif",
            fontSize: 13,
            fontWeight: 600,
            fontStyle: "italic",
          }}
          fill={colors.textSubhead}
        >
          {label}
        </text>
      )}
    </g>
  );
};
