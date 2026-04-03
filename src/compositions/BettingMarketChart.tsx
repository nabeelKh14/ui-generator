import React from "react";
import { useCurrentFrame } from "remotion";
import { ChartCard } from "../components/ChartCard";
import { AnimatedLine } from "../components/LineChart";
import { AxisLabels } from "../components/AxisLabels";
import { Annotation, ArrowMarker } from "../components/Annotation";
import { colors, spacing } from "../design-system/tokens";

export const BettingMarketChart: React.FC = () => {
  const frame = useCurrentFrame();

  const chartW = 1280 - spacing.cardPadH * 2;
  const chartH = 720 - spacing.cardPadV * 2 - 80;
  const marginLeft = spacing.chartLeft;
  const marginRight = spacing.chartRight;
  const marginTop = spacing.chartTop;
  const marginBottom = spacing.chartBottom;

  const xLabels = ["2022", "2023", "2024", "2025", "2026"];
  const yLabels = ["$0", "$20B", "$40B", "$60B", "$80B"];

  // Total market line (red, primary)
  const totalMarketPoints = [
    { x: 0, y: 0.05 },
    { x: 0.25, y: 0.12 },
    { x: 0.5, y: 0.3 },
    { x: 0.75, y: 0.6 },
    { x: 1, y: 1.0 },
  ];

  // On-chain betting line (blue, secondary)
  const onChainPoints = [
    { x: 0, y: 0.01 },
    { x: 0.25, y: 0.03 },
    { x: 0.5, y: 0.08 },
    { x: 0.75, y: 0.18 },
    { x: 1, y: 0.45 },
  ];

  return (
    <ChartCard
      title="On-chain betting market is growing faster than total market"
      subtitle="Global betting market size, USD billions"
    >
      <svg width={chartW} height={chartH}>
        <ArrowMarker />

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
            x={marginLeft + (chartW - marginLeft - marginRight) * 0.75}
            y={marginTop}
            width={(chartW - marginLeft - marginRight) * 0.25}
            height={chartH - marginTop - marginBottom}
            fill={colors.bgHighlight}
            opacity={Math.min(1, (frame - 60) / 20)}
          />
        )}

        {/* Dashed forecast boundary */}
        {frame > 60 && (
          <line
            x1={marginLeft + (chartW - marginLeft - marginRight) * 0.75}
            y1={marginTop}
            x2={marginLeft + (chartW - marginLeft - marginRight) * 0.75}
            y2={chartH - marginBottom}
            stroke={colors.grayLine}
            strokeWidth={2}
            strokeDasharray="8 6"
            opacity={Math.min(1, (frame - 60) / 15)}
          />
        )}

        <AnimatedLine
          points={totalMarketPoints}
          color={colors.redPrimary}
          width={chartW}
          height={chartH}
          delay={40}
          marginLeft={marginLeft}
          marginRight={marginRight}
          marginTop={marginTop}
          marginBottom={marginBottom}
          strokeWidth={3}
        />

        <AnimatedLine
          points={onChainPoints}
          color={colors.blueData}
          width={chartW}
          height={chartH}
          delay={60}
          dashed
          marginLeft={marginLeft}
          marginRight={marginRight}
          marginTop={marginTop}
          marginBottom={marginBottom}
          strokeWidth={3}
        />

        {/* Legend */}
        <g opacity={Math.min(1, Math.max(0, (frame - 80) / 15))}>
          <line
            x1={marginLeft + 20}
            y1={marginTop + 10}
            x2={marginLeft + 50}
            y2={marginTop + 10}
            stroke={colors.redPrimary}
            strokeWidth={3}
          />
          <text
            x={marginLeft + 56}
            y={marginTop + 14}
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: 13,
              fontWeight: 600,
            }}
            fill={colors.redPrimary}
          >
            Total betting market
          </text>

          <line
            x1={marginLeft + 20}
            y1={marginTop + 34}
            x2={marginLeft + 50}
            y2={marginTop + 34}
            stroke={colors.blueData}
            strokeWidth={3}
            strokeDasharray="8 6"
          />
          <text
            x={marginLeft + 56}
            y={marginTop + 38}
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: 13,
              fontWeight: 600,
            }}
            fill={colors.blueData}
          >
            On-chain betting
          </text>
        </g>

        {/* Annotation arrow */}
        {frame > 100 && (
          <Annotation
            fromX={marginLeft + (chartW - marginLeft - marginRight) * 0.87}
            fromY={marginTop + (chartH - marginTop - marginBottom) * 0.35}
            toX={marginLeft + (chartW - marginLeft - marginRight) * 0.92}
            toY={marginTop + (chartH - marginTop - marginBottom) * 0.55}
            label="$80B by 2026"
            delay={100}
            curveOffset={-30}
          />
        )}
      </svg>
    </ChartCard>
  );
};
