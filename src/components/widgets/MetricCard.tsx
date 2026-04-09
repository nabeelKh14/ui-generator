import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { withTiming } from "../../renderer/SpecRenderer";
import { getStylePreset } from "../../design-system/stylePresets";

interface MetricCardProps {
  primary: string;
  secondary?: string;
  data?: {
    rawValues: number[];
    labels?: string[];
    units?: string;
  };
  stylePreset?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({
  primary,
  secondary,
  data,
  stylePreset = "data-documentary",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const preset = getStylePreset(stylePreset);

  const progress = spring({
    frame,
    fps,
    config: {
      damping: 20,
      stiffness: 80,
      mass: 1,
    },
    durationInFrames: 60,
  });

  const value = data?.rawValues?.[0] || 0;
  const animatedValue = Math.round(interpolate(progress, [0, 1], [0, value]));

  return (
    <div
      style={{
        position: "absolute",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: preset.typography.headingFont,
      }}
    >
      <div
        style={{
          backgroundColor: preset.palette.surface,
          borderRadius: 16,
          padding: "48px 64px",
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.2)",
          transform: `scale(${progress})`,
          opacity: progress,
        }}
      >
        <div
          style={{
            fontSize: preset.typography.baseSize * 5,
            fontWeight: 800,
            color: preset.palette.primary,
            textAlign: "center",
            lineHeight: 1,
          }}
        >
          {animatedValue}
          {data?.units && (
            <span
              style={{
                fontSize: preset.typography.baseSize * 1.5,
                marginLeft: 8,
                color: preset.palette.textMuted,
              }}
            >
              {data.units}
            </span>
          )}
        </div>
        <div
          style={{
            fontSize: preset.typography.baseSize * 1.5,
            color: preset.palette.text,
            textAlign: "center",
            marginTop: 16,
            fontWeight: 500,
          }}
        >
          {primary}
        </div>
        {secondary && (
          <div
            style={{
              fontSize: preset.typography.baseSize,
              color: preset.palette.textMuted,
              textAlign: "center",
              marginTop: 8,
            }}
          >
            {secondary}
          </div>
        )}
      </div>
    </div>
  );
};

export default withTiming(MetricCard, {
  entrance: "scale_in",
  active: "static",
  exit: "scale_out",
});
