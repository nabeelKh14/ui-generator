import React from "react";
import { useCurrentFrame, useVideoConfig, spring } from "remotion";

interface AreaChartProps {
  series: Array<{
    points: { x: number; y: number }[];
    color: string;
    label: string;
  }>;
  width: number;
  height: number;
  marginLeft?: number;
  marginRight?: number;
  marginTop?: number;
  marginBottom?: number;
  delay?: number;
  stacked?: boolean;
}

export const AreaChart: React.FC<AreaChartProps> = ({
  series,
  width,
  height,
  marginLeft = 0,
  marginRight = 0,
  marginTop = 0,
  marginBottom = 0,
  delay = 0,
  stacked = false,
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

  const toSVG = (p: { x: number; y: number }) => ({
    x: marginLeft + p.x * innerWidth,
    y: marginTop + (1 - p.y) * innerHeight,
  });

  const visibleCount = Math.max(
    2,
    Math.floor((series[0]?.points.length ?? 0) * progress),
  );

  return (
    <g>
      {series.map((s, si) => {
        const slice = s.points.slice(0, visibleCount);
        if (slice.length < 2) return null;

        const linePath = slice
          .map((p, i) => {
            const svg = toSVG(p);
            return `${i === 0 ? "M" : "L"} ${svg.x} ${svg.y}`;
          })
          .join(" ");

        const lastPoint = toSVG(slice[slice.length - 1]);
        const firstPoint = toSVG(slice[0]);

        const areaPath = `${linePath} L ${lastPoint.x} ${marginTop + innerHeight} L ${firstPoint.x} ${marginTop + innerHeight} Z`;

        return (
          <g key={si}>
            <path d={areaPath} fill={s.color} opacity={0.15} />
            <path
              d={linePath}
              stroke={s.color}
              strokeWidth={3}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );
      })}

      {/* Legend */}
      {series.map((s, si) => (
        <g key={`legend-${si}`}>
          <rect
            x={width - marginRight - 140}
            y={marginTop + si * 24}
            width={12}
            height={12}
            fill={s.color}
            rx={2}
          />
          <text
            x={width - marginRight - 122}
            y={marginTop + si * 24 + 11}
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: 13,
              fontWeight: 600,
            }}
            fill={s.color}
          >
            {s.label}
          </text>
        </g>
      ))}
    </g>
  );
};
