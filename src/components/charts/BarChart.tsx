import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { getStylePreset } from "../../design-system/stylePresets";

interface BarChartProps {
  data?: {
    rawValues: number[];
    labels: string[];
    highlightValues?: number[];
  };
  stylePreset?: string;
}

const BarChart: React.FC<BarChartProps> = ({
  data,
  stylePreset = "data-documentary",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const preset = getStylePreset(stylePreset);

  if (!data || !data.rawValues.length) {
    return null;
  }

  const maxValue = Math.max(...data.rawValues);
  const progress = spring({
    frame,
    fps,
    config: {
      damping: 25,
      stiffness: 120,
      mass: 1,
    },
    durationInFrames: 45,
  });

  const barWidth = 80;
  const gap = 40;
  const chartHeight = 300;
  const totalWidth = data.rawValues.length * (barWidth + gap) - gap;
  const startX = (1280 - totalWidth) / 2;

  return (
    <div
      style={{
        position: "absolute",
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "relative",
          width: totalWidth + 100,
          height: chartHeight + 100,
        }}
      >
        {data.rawValues.map((value, index) => {
          const barHeight = (value / maxValue) * chartHeight * progress;
          const isHighlighted = data.highlightValues?.includes(index);

          return (
            <div
              key={index}
              style={{
                position: "absolute",
                left: startX + index * (barWidth + gap),
                bottom: 50,
                width: barWidth,
                height: barHeight,
                backgroundColor: isHighlighted
                  ? preset.palette.accent
                  : preset.palette.primary,
                borderRadius: 8,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "flex-end",
                paddingBottom: 8,
              }}
            >
              <span
                style={{
                  color: "white",
                  fontFamily: preset.typography.monoFont || "monospace",
                  fontSize: preset.typography.baseSize * 0.8,
                  fontWeight: 600,
                }}
              >
                {value}
              </span>
            </div>
          );
        })}
        {data.labels.map((label, index) => (
          <div
            key={`label-${index}`}
            style={{
              position: "absolute",
              left: startX + index * (barWidth + gap),
              bottom: 10,
              width: barWidth,
              textAlign: "center",
              fontFamily: preset.typography.bodyFont,
              fontSize: preset.typography.baseSize * 0.9,
              color: preset.palette.textMuted,
            }}
          >
            {label}
          </div>
        ))}
      </div>
    </div>
  );
};

export default BarChart;
