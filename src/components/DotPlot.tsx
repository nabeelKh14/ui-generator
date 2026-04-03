import React from "react";
import { useCurrentFrame, useVideoConfig, spring } from "remotion";
import { colors, typography } from "../design-system/tokens";

export interface DotPlotItem {
  label: string;
  value: number;
  valueLabel: string;
  color: string;
  delay: number;
  highlight?: boolean;
}

interface DotPlotProps {
  items: DotPlotItem[];
  width: number;
  height: number;
  leftMargin?: number;
}

export const DotPlot: React.FC<DotPlotProps> = ({
  items,
  width,
  height,
  leftMargin = 200,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rowHeight = height / items.length;

  return (
    <svg width={width} height={height}>
      {items.map((item, i) => {
        const progress = spring({
          frame: frame - item.delay,
          fps,
          config: { damping: 18, stiffness: 80 },
        });
        const y = rowHeight * i + rowHeight / 2;
        const lineStart = leftMargin + 10;
        const maxLineWidth = width - leftMargin - 100;
        const dotX = lineStart + maxLineWidth * item.value * progress;

        return (
          <g key={i}>
            {/* Highlight band */}
            {item.highlight && (
              <rect
                x={0}
                y={y - rowHeight / 2}
                width={width}
                height={rowHeight}
                fill={colors.bgHighlight}
              />
            )}

            {/* Row label - supports multiline */}
            {item.label.split("\n").map((line, li) => (
              <text
                key={li}
                x={leftMargin - 10}
                y={
                  y +
                  5 +
                  li * 16 -
                  ((item.label.split("\n").length - 1) * 16) / 2
                }
                textAnchor="end"
                style={{ ...typography.axisLabel, fontSize: 14 }}
                fill={colors.textSubhead}
              >
                {line}
              </text>
            ))}

            {/* Horizontal line */}
            <line
              x1={lineStart}
              y1={y}
              x2={dotX}
              y2={y}
              stroke={item.color}
              strokeWidth={2}
            />

            {/* Terminal dot */}
            <circle cx={dotX} cy={y} r={10} fill={item.color} />

            {/* Value label */}
            <text
              x={dotX + 20}
              y={y + 7}
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: 22,
                fontWeight: 800,
              }}
              fill={item.color}
            >
              {item.valueLabel}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
