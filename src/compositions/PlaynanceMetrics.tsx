import React from "react";
import { useCurrentFrame } from "remotion";
import { ChartCard } from "../components/ChartCard";
import { DotPlot } from "../components/DotPlot";
import { colors } from "../design-system/tokens";

export const PlaynanceMetrics: React.FC = () => {
  const frame = useCurrentFrame();

  const items = [
    {
      label: "Daily Active Users",
      value: 0.8,
      valueLabel: "2.5mn",
      color: colors.redPrimary,
      delay: 40,
      highlight: true,
    },
    {
      label: "Avg. Bet Size",
      value: 0.45,
      valueLabel: "$12",
      color: colors.blueData,
      delay: 55,
    },
    {
      label: "Revenue / User",
      value: 0.55,
      valueLabel: "$3.40",
      color: colors.tealData,
      delay: 70,
    },
    {
      label: "Retention (D30)",
      value: 0.35,
      valueLabel: "42%",
      color: colors.grayLine,
      delay: 85,
    },
  ];

  return (
    <ChartCard
      title="Playnance social casino metrics outperform industry benchmarks"
      subtitle="Key performance indicators vs. social casino industry average"
    >
      <DotPlot items={items} width={1200} height={380} leftMargin={200} />

      {/* Industry avg marker */}
      {frame > 95 && (
        <div
          style={{
            position: "absolute",
            left: 280,
            bottom: 90,
            color: colors.grayLine,
            fontSize: 12,
            fontWeight: 400,
            fontFamily: "Inter, sans-serif",
            opacity: Math.min(1, (frame - 95) / 12),
          }}
        >
          Industry avg
          <span
            style={{
              display: "block",
              width: 2,
              height: 24,
              backgroundColor: colors.grayLine,
              marginLeft: 0,
              marginTop: 4,
            }}
          />
        </div>
      )}

      {/* "Now" label */}
      {frame > 100 && (
        <div
          style={{
            position: "absolute",
            right: 56,
            bottom: 140,
            color: colors.redAccent,
            fontStyle: "italic",
            fontSize: 20,
            fontWeight: 700,
            fontFamily: "Inter, sans-serif",
            opacity: Math.min(1, (frame - 100) / 15),
          }}
        >
          Now
        </div>
      )}
    </ChartCard>
  );
};
