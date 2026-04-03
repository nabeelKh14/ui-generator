import React from "react";
import { useCurrentFrame } from "remotion";
import { ChartCard } from "../components/ChartCard";
import { DotPlot } from "../components/DotPlot";
import { colors } from "../design-system/tokens";

export const FlashblocksChart: React.FC = () => {
  const frame = useCurrentFrame();

  const items = [
    {
      label: "Ethereum L1",
      value: 1.0,
      valueLabel: "15s",
      color: colors.grayDot,
      delay: 40,
    },
    {
      label: "World Chain\n(pre-Flashblocks)",
      value: 0.133,
      valueLabel: "2s",
      color: colors.grayDot,
      delay: 55,
    },
    {
      label: "Solana",
      value: 0.06,
      valueLabel: "~400ms",
      color: colors.blueData,
      delay: 70,
    },
    {
      label: "World Chain\n(MiniKit 2.0)",
      value: 0.013,
      valueLabel: "200ms",
      color: colors.redPrimary,
      delay: 85,
      highlight: true,
    },
  ];

  return (
    <ChartCard
      title="Flashblocks cuts World Chain confirmation time to near-instant"
      subtitle="Transaction confirmation time, milliseconds, by network"
    >
      <DotPlot items={items} width={1200} height={400} leftMargin={220} />

      {/* "Now" label animates in */}
      {frame > 100 && (
        <div
          style={{
            position: "absolute",
            right: 56,
            bottom: 120,
            color: colors.redAccent,
            fontStyle: "italic",
            fontSize: 22,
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
