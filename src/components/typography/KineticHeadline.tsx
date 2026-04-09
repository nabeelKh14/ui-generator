import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { withTiming } from "../../renderer/SpecRenderer";
import { getStylePreset } from "../../design-system/stylePresets";

interface KineticHeadlineProps {
  primary: string;
  secondary?: string;
  tertiary?: string;
  stylePreset?: string;
  choreography?: {
    entrance: string;
    active: string;
    exit: string;
    emphasisTiming?: number[];
  };
}

const KineticHeadline: React.FC<KineticHeadlineProps> = ({
  primary,
  secondary,
  stylePreset = "data-documentary",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const preset = getStylePreset(stylePreset);

  const entranceProgress = spring({
    frame,
    fps,
    config: {
      damping: 15,
      stiffness: 100,
      mass: 1,
    },
    durationInFrames: 45,
  });

  const yOffset = interpolate(entranceProgress, [0, 1], [100, 0], {
    extrapolateRight: "clamp",
  });

  const opacity = interpolate(entranceProgress, [0, 0.5, 1], [0, 0.8, 1], {
    extrapolateRight: "clamp",
  });

  const scale = interpolate(entranceProgress, [0, 1], [0.8, 1], {
    extrapolateRight: "clamp",
  });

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
        transform: `translateY(${yOffset}px) scale(${scale})`,
        opacity,
      }}
    >
      <h1
        style={{
          fontSize: preset.typography.baseSize * 3.5,
          fontWeight: 700,
          color: preset.palette.text,
          textAlign: "center",
          margin: 0,
          letterSpacing: preset.typography.letterSpacing,
          lineHeight: preset.typography.lineHeight,
        }}
      >
        {primary}
      </h1>
      {secondary && (
        <p
          style={{
            fontSize: preset.typography.baseSize * 1.5,
            color: preset.palette.textMuted,
            textAlign: "center",
            marginTop: 24,
            marginBottom: 0,
            maxWidth: "80%",
            lineHeight: preset.typography.lineHeight,
          }}
        >
          {secondary}
        </p>
      )}
    </div>
  );
};

export default withTiming(KineticHeadline, {
  entrance: "scale_with_overshoot",
  active: "static",
  exit: "fade",
});
