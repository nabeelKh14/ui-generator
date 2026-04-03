import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { colors, spacing, typography } from "../design-system/tokens";

interface ChartCardProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  subtitle,
  children,
}) => {
  const frame = useCurrentFrame();
  const cardOpacity = Math.min(1, Math.max(0, frame / 15));
  const ruleWidth = Math.min(100, Math.max(0, (frame - 5) * 6.67));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: colors.bgPrimary,
        fontFamily: "Inter, sans-serif",
        opacity: cardOpacity,
      }}
    >
      {/* Top red rule - slides in from left */}
      <div
        style={{
          height: 4,
          backgroundColor: colors.borderTop,
          width: `${ruleWidth}%`,
        }}
      />

      <div
        style={{
          padding: `${spacing.cardPadV}px ${spacing.cardPadH}px`,
          height: "100%",
          boxSizing: "border-box",
        }}
      >
        {/* Title - fades in */}
        <h1
          style={{
            ...typography.title,
            margin: 0,
            marginBottom: 8,
            lineHeight: 1.25,
            opacity: Math.min(1, Math.max(0, (frame - 15) / 15)),
          }}
        >
          {title}
        </h1>

        {/* Subtitle - fades in after title */}
        <p
          style={{
            ...typography.subtitle,
            margin: 0,
            marginBottom: 32,
            opacity: Math.min(1, Math.max(0, (frame - 30) / 10)),
          }}
        >
          {subtitle}
        </p>

        {/* Chart area */}
        {children}
      </div>
    </AbsoluteFill>
  );
};
