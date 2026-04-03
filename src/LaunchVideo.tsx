import React from "react";
import {
  AbsoluteFill,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

type Language = "en" | "ko";

interface Copy {
  hook: string;
  reveal: string;
  features: string[];
  cta: string;
}

const copy: Record<Language, Copy> = {
  en: {
    hook: "The wait is over.",
    reveal: "ishaan is gay",
    features: ["100% Authentic", "Unapologetic", "The Ultimate Game Changer"],
    cta: "Available Now. Link in bio.",
  },
  ko: {
    hook: "기다림은 끝났다.",
    reveal: "이샨은 게이",
    features: ["100% 진짜", "당당하게", "완벽한 게임 체인저"],
    cta: "지금 확인하세요. 프로필 링크.",
  },
};

const containerStyle: React.CSSProperties = {
  width: "100%",
  height: "100%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: "#0a0a0a",
  position: "relative",
  overflow: "hidden",
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
};

const hookStyle: React.CSSProperties = {
  color: "#ffffff",
  fontSize: 72,
  fontWeight: 900,
  textAlign: "center",
  letterSpacing: "-0.02em",
  lineHeight: 1.1,
  padding: "0 40px",
};

const revealStyle: React.CSSProperties = {
  color: "#ffffff",
  fontSize: 96,
  fontWeight: 900,
  textAlign: "center",
  letterSpacing: "-0.02em",
  lineHeight: 1.1,
  padding: "0 40px",
  textTransform: "uppercase",
};

const featureStyle: React.CSSProperties = {
  color: "#a78bfa",
  fontSize: 80,
  fontWeight: 800,
  textAlign: "center",
  letterSpacing: "-0.01em",
  lineHeight: 1.2,
  padding: "0 40px",
};

const ctaStyle: React.CSSProperties = {
  color: "#ffffff",
  fontSize: 56,
  fontWeight: 700,
  textAlign: "center",
  letterSpacing: "-0.01em",
  lineHeight: 1.4,
  padding: "0 40px",
};

const glowStyle: React.CSSProperties = {
  position: "absolute",
  width: 600,
  height: 600,
  borderRadius: "50%",
  filter: "blur(120px)",
  pointerEvents: "none",
};

const HookPhase: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({ frame, fps, config: { damping: 12, stiffness: 120 } });
  const opacity = interpolate(frame, [0, 10], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        ...containerStyle,
        opacity,
      }}
    >
      <div
        style={{
          ...glowStyle,
          background:
            "radial-gradient(circle, rgba(99,102,241,0.3), transparent 70%)",
          opacity: interpolate(frame, [0, 40], [0, 0.6], {
            extrapolateRight: "clamp",
          }),
        }}
      />
      <div
        style={{
          ...hookStyle,
          transform: `scale(${scale})`,
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

const RevealPhase: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 100, mass: 0.8 },
  });

  const translateY = interpolate(enterSpring, [0, 1], [400, 0]);
  const opacity = interpolate(frame, [0, 8], [0, 1], {
    extrapolateRight: "clamp",
  });

  const glowPulse = interpolate(Math.sin(frame * 0.15), [-1, 1], [0.3, 0.7]);

  return (
    <AbsoluteFill style={{ ...containerStyle, opacity }}>
      <div
        style={{
          ...glowStyle,
          background:
            "radial-gradient(circle, rgba(168,85,247,0.4), transparent 70%)",
          opacity: glowPulse,
        }}
      />
      <div
        style={{
          ...revealStyle,
          transform: `translateY(${translateY}px)`,
          textShadow:
            "0 0 40px rgba(168,85,247,0.5), 0 0 80px rgba(168,85,247,0.2)",
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

const FeatureItem: React.FC<{ text: string; index: number }> = ({
  text,
  index,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterSpring = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 140 },
  });

  const scale = interpolate(enterSpring, [0, 1], [0.5, 1]);
  const translateY = interpolate(enterSpring, [0, 1], [60, 0]);
  const opacity = interpolate(enterSpring, [0, 1], [0, 1]);

  const exitOpacity = interpolate(frame, [28, 40], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ opacity: opacity * exitOpacity }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: index === 1 ? "#0a0a0a" : "#0a0a0a",
        }}
      >
        <div
          style={{
            ...featureStyle,
            color:
              index === 0 ? "#a78bfa" : index === 1 ? "#f472b6" : "#34d399",
            transform: `scale(${scale}) translateY(${translateY}px)`,
            textShadow:
              index === 0
                ? "0 0 30px rgba(167,139,250,0.4)"
                : index === 1
                  ? "0 0 30px rgba(244,114,182,0.4)"
                  : "0 0 30px rgba(52,211,153,0.4)",
          }}
        >
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const CTAPhase: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: "clamp",
  });

  const scale = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 100 },
  });

  return (
    <AbsoluteFill style={{ ...containerStyle, opacity: fadeIn }}>
      <div
        style={{
          ...glowStyle,
          background:
            "radial-gradient(circle, rgba(52,211,153,0.25), transparent 70%)",
          opacity: fadeIn * 0.8,
        }}
      />
      <div
        style={{
          ...ctaStyle,
          transform: `scale(${scale})`,
          color: "#34d399",
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

export const LaunchVideo: React.FC<{ language: Language }> = ({ language }) => {
  const t = copy[language];

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      {/* Phase 1: Hook — Frames 0–90 */}
      <Sequence durationInFrames={90}>
        <HookPhase text={t.hook} />
      </Sequence>

      {/* Phase 2: Reveal — Frames 90–200 */}
      <Sequence from={90} durationInFrames={110}>
        <RevealPhase text={t.reveal} />
      </Sequence>

      {/* Phase 3: Features — Frames 200–360, staggered */}
      <Sequence from={200} durationInFrames={50}>
        <FeatureItem text={t.features[0]} index={0} />
      </Sequence>
      <Sequence from={250} durationInFrames={50}>
        <FeatureItem text={t.features[1]} index={1} />
      </Sequence>
      <Sequence from={300} durationInFrames={60}>
        <FeatureItem text={t.features[2]} index={2} />
      </Sequence>

      {/* Phase 4: CTA — Frames 360–450 */}
      <Sequence from={360} durationInFrames={90}>
        <CTAPhase text={t.cta} />
      </Sequence>

      {/* Background audio placeholder */}
      {/* Uncomment and set src when audio file is available:
      <Audio src={staticFile("launch-track.mp3")} volume={0.6} /> */}
    </AbsoluteFill>
  );
};
