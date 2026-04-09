import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { getStylePreset } from "../../design-system/stylePresets";

interface TypewriterProps {
  primary: string;
  stylePreset?: string;
}

const Typewriter: React.FC<TypewriterProps> = ({
  primary,
  stylePreset = "data-documentary",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const preset = getStylePreset(stylePreset);

  const charactersPerSecond = 15;
  const totalFrames = Math.ceil((primary.length / charactersPerSecond) * fps);
  const progress = interpolate(frame, [0, totalFrames], [0, 1], {
    extrapolateRight: "clamp",
  });

  const visibleCharacters = Math.floor(primary.length * progress);
  const visibleText = primary.substring(0, visibleCharacters);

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
        fontFamily: preset.typography.bodyFont,
        padding: "0 10%",
      }}
    >
      <p
        style={{
          fontSize: preset.typography.baseSize * 1.8,
          color: preset.palette.text,
          textAlign: "left",
          lineHeight: preset.typography.lineHeight * 1.2,
          whiteSpace: "pre-wrap",
        }}
      >
        {visibleText}
        <span
          style={{
            opacity: frame % 20 < 10 ? 1 : 0,
            fontWeight: 700,
          }}
        >
          |
        </span>
      </p>
    </div>
  );
};

export default Typewriter;
