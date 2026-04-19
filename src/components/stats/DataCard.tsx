"use client";

import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { SparklineChart } from "@/components/charts/SparklineChart";

interface DataCardProps {
  value: string | number;
  label: string;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  sparklineData?: number[];
  icon?: React.ReactNode;
  description?: string;
  accentColor?: string;
  startFrame?: number;
}

const TrendArrowUp = ({ color }: { color: string }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M8 3L14 9H2L8 3Z" fill={color} />
  </svg>
);

const TrendArrowDown = ({ color }: { color: string }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M8 13L2 7H14L8 13Z" fill={color} />
  </svg>
);

export const DataCard: React.FC<DataCardProps> = ({
  value,
  label,
  trend,
  trendValue,
  sparklineData,
  icon,
  description,
  accentColor = "#00aaff",
  startFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardProgress = interpolate(
    frame,
    [startFrame, startFrame + fps * 0.4],
    [0, 1],
    { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.5)) }
  );

  const slideX = interpolate(cardProgress, [0, 1], [100, 0]);
  const scale = interpolate(cardProgress, [0, 1], [0.9, 1]);

  const valueProgress = interpolate(
    frame,
    [startFrame + fps * 0.2, startFrame + fps * 0.6],
    [0, 1],
    { extrapolateRight: "clamp", easing: Easing.out(Easing.ease) }
  );

  const trendColor =
    trend === "up" ? "#4DFF6E" : trend === "down" ? "#FF4D4D" : "#888";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        padding: 24,
        backgroundColor: "#141414",
        borderRadius: 16,
        border: "1px solid rgba(255,255,255,0.08)",
        minWidth: 200,
        opacity: cardProgress,
        transform: `translateX(${slideX}px) scale(${scale})`,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: 12,
              color: "#888",
              fontWeight: 500,
              letterSpacing: 0.5,
              marginBottom: 8,
              textTransform: "uppercase",
            }}
          >
            {label}
          </div>

          <div
            style={{
              fontSize: 36,
              fontWeight: 700,
              color: "#F0EDE6",
              fontFamily: "'Syne', sans-serif",
              opacity: valueProgress,
              lineHeight: 1,
            }}
          >
            {value}
          </div>

          {(trend || trendValue) && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                marginTop: 8,
                opacity: valueProgress,
              }}
            >
              {trend === "up" && <TrendArrowUp color={trendColor} />}
              {trend === "down" && <TrendArrowDown color={trendColor} />}
              {trendValue && (
                <span style={{ fontSize: 14, color: trendColor, fontWeight: 600 }}>
                  {trendValue}
                </span>
              )}
            </div>
          )}

          {description && (
            <div
              style={{
                fontSize: 13,
                color: "#666",
                marginTop: 8,
                lineHeight: 1.4,
              }}
            >
              {description}
            </div>
          )}
        </div>

        {icon && (
          <div
            style={{
              width: 48,
              height: 48,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 12,
              backgroundColor: `${accentColor}20`,
              color: accentColor,
              opacity: valueProgress,
            }}
          >
            {icon}
          </div>
        )}
      </div>

      {sparklineData && sparklineData.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <SparklineChart
            data={sparklineData}
            color={accentColor}
            width={160}
            height={40}
            startFrame={startFrame + fps * 0.3}
          />
        </div>
      )}

      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 4,
          height: "100%",
          backgroundColor: accentColor,
          borderRadius: "16px 0 0 16px",
          opacity: cardProgress * 0.6,
        }}
      />
    </div>
  );
};

export default DataCard;
