import React from "react";
import { useCurrentFrame } from "remotion";
import { ChartCard } from "../components/ChartCard";
import { AreaChart } from "../components/AreaChart";
import { AxisLabels } from "../components/AxisLabels";
import { colors, spacing } from "../design-system/tokens";

export const IgamingShare: React.FC = () => {
  const frame = useCurrentFrame();

  const chartW = 1280 - spacing.cardPadH * 2;
  const chartH = 720 - spacing.cardPadV * 2 - 80;
  const marginLeft = spacing.chartLeft;
  const marginRight = spacing.chartRight;
  const marginTop = spacing.chartTop;
  const marginBottom = spacing.chartBottom;

  const xLabels = ["2020", "2021", "2022", "2023", "2024", "2025", "2026"];
  const yLabels = ["0%", "20%", "40%", "60%", "80%", "100%"];

  // iGaming share (area fill)
  const igamingPoints = [
    { x: 0, y: 0.12 },
    { x: 0.167, y: 0.15 },
    { x: 0.333, y: 0.2 },
    { x: 0.5, y: 0.28 },
    { x: 0.667, y: 0.38 },
    { x: 0.833, y: 0.5 },
    { x: 1, y: 0.62 },
  ];

  // Traditional gaming (inverse)
  const traditionalPoints = [
    { x: 0, y: 0.88 },
    { x: 0.167, y: 0.85 },
    { x: 0.333, y: 0.8 },
    { x: 0.5, y: 0.72 },
    { x: 0.667, y: 0.62 },
    { x: 0.833, y: 0.5 },
    { x: 1, y: 0.38 },
  ];

  return (
    <ChartCard
      title="iGaming is taking an increasing share of global gaming revenue"
      subtitle="Market share of iGaming vs. traditional gaming, percent"
    >
      <svg width={chartW} height={chartH}>
        {/* Grid lines */}
        {yLabels.map((_, i) => {
          const y =
            marginTop +
            ((chartH - marginTop - marginBottom) / (yLabels.length - 1)) * i;
          return (
            <line
              key={i}
              x1={marginLeft}
              y1={y}
              x2={chartW - marginRight}
              y2={y}
              stroke="#E0DCD4"
              strokeWidth={1}
            />
          );
        })}

        <AxisLabels
          xLabels={xLabels}
          yLabels={yLabels}
          width={chartW}
          height={chartH}
          marginLeft={marginLeft}
          marginRight={marginRight}
          marginTop={marginTop}
          marginBottom={marginBottom}
          delay={15}
        />

        {/* Forecast overlay */}
        {frame > 60 && (
          <rect
            x={marginLeft + (chartW - marginLeft - marginRight) * 0.833}
            y={marginTop}
            width={(chartW - marginLeft - marginRight) * 0.167}
            height={chartH - marginTop - marginBottom}
            fill={colors.bgHighlight}
            opacity={Math.min(1, (frame - 60) / 20)}
          />
        )}

        {frame > 60 && (
          <line
            x1={marginLeft + (chartW - marginLeft - marginRight) * 0.833}
            y1={marginTop}
            x2={marginLeft + (chartW - marginLeft - marginRight) * 0.833}
            y2={chartH - marginBottom}
            stroke={colors.grayLine}
            strokeWidth={2}
            strokeDasharray="8 6"
            opacity={Math.min(1, (frame - 60) / 15)}
          />
        )}

        <AreaChart
          series={[
            {
              points: igamingPoints,
              color: colors.redPrimary,
              label: "iGaming",
            },
            {
              points: traditionalPoints,
              color: colors.grayLine,
              label: "Traditional",
            },
          ]}
          width={chartW}
          height={chartH}
          marginLeft={marginLeft}
          marginRight={marginRight}
          marginTop={marginTop}
          marginBottom={marginBottom}
          delay={40}
        />
      </svg>
    </ChartCard>
  );
};
