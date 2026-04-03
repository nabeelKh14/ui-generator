import React from "react";
import { useCurrentFrame } from "remotion";
import { colors, typography } from "../design-system/tokens";

interface AxisLabelsProps {
  xLabels: string[];
  yLabels: string[];
  width: number;
  height: number;
  marginLeft?: number;
  marginRight?: number;
  marginTop?: number;
  marginBottom?: number;
  delay?: number;
}

export const AxisLabels: React.FC<AxisLabelsProps> = ({
  xLabels,
  yLabels,
  width,
  height,
  marginLeft = 0,
  marginRight = 0,
  marginTop = 0,
  marginBottom = 0,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const opacity = Math.min(1, Math.max(0, (frame - delay) / 15));

  const innerWidth = width - marginLeft - marginRight;
  const innerHeight = height - marginTop - marginBottom;

  return (
    <g opacity={opacity}>
      {/* X-axis labels */}
      {xLabels.map((label, i) => {
        const x = marginLeft + (innerWidth / (xLabels.length - 1)) * i;
        return (
          <text
            key={`x-${i}`}
            x={x}
            y={height - 8}
            textAnchor="middle"
            style={{ ...typography.axisLabel }}
            fill={colors.textSubhead}
          >
            {label}
          </text>
        );
      })}

      {/* Y-axis labels */}
      {yLabels.map((label, i) => {
        const y = marginTop + (innerHeight / (yLabels.length - 1)) * i;
        return (
          <text
            key={`y-${i}`}
            x={marginLeft - 12}
            y={y + 4}
            textAnchor="end"
            style={{ ...typography.axisLabel }}
            fill={colors.textSubhead}
          >
            {label}
          </text>
        );
      })}
    </g>
  );
};
