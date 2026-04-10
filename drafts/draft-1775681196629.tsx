"use client";

import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";

type Scene = {
  from: number;
  durationInFrames: number;
  component: React.FC<any>;
  props?: Record<string, any>;
};

// --- 1. DESIGN TOKENS (BRAND MASTER V2) ---
const tokens: any = {
  colors: {
    bg: "#080808",
    surface: "#0e0e0e",
    card: "#111111",
    text: "#F0F0F0",
    muted: "#888888",
    redAccent: "#E3120B",
    blueAccent: "#0033FF",
    signalGreen: "#4DFF6E",
    signalRed: "#FF4D4D",
  },
  fonts: {
    display: "'Syne', sans-serif",
    body: "'Syne', sans-serif",
    mono: "'Syne Mono', monospace",
  },
  type: {
    display: {
      fontFamily: "'Syne', sans-serif",
      fontSize: 110,
      fontWeight: 700,
      lineHeight: 1.1,
    },
    heading: {
      fontFamily: "'Syne', sans-serif",
      fontSize: 72,
      fontWeight: 600,
      lineHeight: 1.2,
    },
    body: {
      fontFamily: "'Syne', sans-serif",
      fontSize: 32,
      fontWeight: 400,
      lineHeight: 1.5,
    },
    label: {
      fontFamily: "'Syne Mono', monospace",
      fontSize: 24,
      fontWeight: 400,
      textTransform: "uppercase",
      letterSpacing: "0.05em",
    },
  },
  spacing: {
    md: 20,
    lg: 40,
    xl: 80,
  },
  layout: {
    safeMargin: 80,
  },
  motion: {
    duration: 24, // frames
    stagger: 4, // frames
  },
};

// --- 2. TYPE DEFINITIONS ---
type TranscriptWord = { start: number; end: number; text: string };
type Transcript = TranscriptWord[];

// --- 3. REUSABLE COMPONENTS ---

const AnimatedLine: React.FC<{
  children: React.ReactNode;
  delay?: number;
}> = ({ children, delay = 0 }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(
    frame,
    [delay, delay + tokens.motion.duration],
    [0, 1],
    {
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.ease),
    },
  );

  return (
    <div style={{ overflow: "hidden" }}>
      <div
        style={{
          transform: `translateY(${interpolate(progress, [0, 1], [100, 0])}%)`,
          opacity: progress,
        }}
      >
        {children}
      </div>
    </div>
  );
};

const StyledBar: React.FC<{
  height: number;
  color: string;
  label: string;
  delay: number;
}> = ({ height, color, label, delay }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(
    frame,
    [delay, delay + tokens.motion.duration * 1.5],
    [0, 1],
    {
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.quad),
    },
  );

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: tokens.spacing.md,
      }}
    >
      <div
        style={{
          width: 80,
          height: 300,
          backgroundColor: tokens.colors.surface,
          display: "flex",
          alignItems: "flex-end",
        }}
      >
        <div
          style={{
            width: "100%",
            height: `${height}%`,
            backgroundColor: color,
            transform: `scaleY(${progress})`,
            transformOrigin: "bottom",
          }}
        />
      </div>
      <p
        style={{
          ...tokens.type.label,
          color: tokens.colors.muted,
          opacity: progress,
        }}
      >
        {label}
      </p>
    </div>
  );
};

// --- 4. SCENE COMPONENTS ---

const Scene_Hook: React.FC<{ companies: string[] }> = ({ companies }) => {
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        gap: tokens.spacing.lg,
        padding: tokens.layout.safeMargin,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        {companies.map((name, i) => (
          <AnimatedLine key={name} delay={i * 30}>
            <h1 style={{ ...tokens.type.display, color: tokens.colors.text }}>
              {name}
            </h1>
          </AnimatedLine>
        ))}
        <AnimatedLine delay={100}>
          <p
            style={{
              ...tokens.type.body,
              color: tokens.colors.muted,
              marginTop: tokens.spacing.lg,
            }}
          >
            Three of the biggest names in AI just formed a new alliance.
          </p>
        </AnimatedLine>
      </div>
    </AbsoluteFill>
  );
};

const Scene_OfficialReason: React.FC = () => {
  const frame = useCurrentFrame();
  const cartelRevealFrame = 280; // Frame where "cartel" is spoken

  const cartelProgress = interpolate(
    frame,
    [cartelRevealFrame, cartelRevealFrame + 15],
    [0, 1],
    {
      extrapolateRight: "clamp",
      easing: Easing.elastic(1),
    },
  );

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: tokens.layout.safeMargin,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: tokens.spacing.xl,
        }}
      >
        <AnimatedLine delay={0}>
          <p style={{ ...tokens.type.body, color: tokens.colors.text }}>
            Officially, it's about security.
          </p>
        </AnimatedLine>
        <div
          style={{
            display: "flex",
            gap: tokens.spacing.lg,
            position: "relative",
          }}
        >
          <StyledBar
            height={70}
            color={tokens.colors.blueAccent}
            label="Security"
            delay={15}
          />
          <StyledBar
            height={85}
            color={tokens.colors.blueAccent}
            label="Protection"
            delay={20}
          />
          <StyledBar
            height={60}
            color={tokens.colors.blueAccent}
            label="Responsibility"
            delay={25}
          />
        </div>
        <div
          style={{
            position: "absolute",
            transform: `scale(${interpolate(
              cartelProgress,
              [0, 1],
              [2, 1],
            )}) rotate(-10deg)`,
            opacity: cartelProgress,
          }}
        >
          <h1
            style={{
              ...tokens.type.display,
              fontSize: 200,
              color: tokens.colors.redAccent,
              WebkitTextStroke: `2px ${tokens.colors.bg}`,
            }}
          >
            CARTEL
          </h1>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene_Rules: React.FC = () => {
  const frame = useCurrentFrame();
  const accessFrame = 200;
  const shutoutFrame = 260;

  const lineProgress = (delay: number) =>
    interpolate(frame, [delay, delay + 40], [0, 1], {
      extrapolateRight: "clamp",
    });

  const accessOpacity = interpolate(
    frame,
    [accessFrame, accessFrame + 15],
    [0.3, 1],
  );
  const shutoutOpacity = interpolate(
    frame,
    [shutoutFrame, shutoutFrame + 15],
    [0.3, 1],
  );

  const renderLine = (i: number, isAccess: boolean, total: number) => {
    const angle = (i / total) * 360;
    const progress = lineProgress(i * tokens.motion.stagger);
    const opacity = isAccess ? accessOpacity : shutoutOpacity;
    const color = isAccess
      ? tokens.colors.signalGreen
      : tokens.colors.signalRed;

    return (
      <div
        key={i}
        style={{
          position: "absolute",
          width: 4,
          height: 250,
          backgroundColor: color,
          transformOrigin: "top center",
          top: "50%",
          left: "50%",
          transform: `translate(-50%, -100%) rotate(${angle}deg) translateY(-80px) scaleY(${progress})`,
          opacity: isAccess ? opacity : opacity * (i % 2), // make some shutout lines flicker
        }}
      />
    );
  };

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          width: 160,
          height: 160,
          borderRadius: "50%",
          backgroundColor: tokens.colors.blueAccent,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          transform: `scale(${lineProgress(0)})`,
        }}
      >
        <p style={{ ...tokens.type.label, color: tokens.colors.bg }}>
          THE RULES
        </p>
      </div>
      {[...Array(12)].map((_, i) => renderLine(i, true, 12))}
      {[...Array(12)].map((_, i) => renderLine(i, false, 12))}
      <div
        style={{
          position: "absolute",
          bottom: tokens.layout.safeMargin,
          display: "flex",
          gap: tokens.spacing.xl,
        }}
      >
        <p
          style={{
            ...tokens.type.body,
            color: tokens.colors.signalGreen,
            opacity: accessOpacity,
          }}
        >
          Who gets access
        </p>
        <p
          style={{
            ...tokens.type.body,
            color: tokens.colors.signalRed,
            opacity: shutoutOpacity,
          }}
        >
          Who gets shut out
        </p>
      </div>
    </AbsoluteFill>
  );
};

const Scene_Divide: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, tokens.motion.duration], [0, 1], {
    easing: Easing.out(Easing.ease),
  });

  const leftClipPath = `inset(0 ${interpolate(
    progress,
    [0, 1],
    [50, 0],
  )}% 0 0)`;
  const rightClipPath = `inset(0 0 0 ${interpolate(
    progress,
    [0, 1],
    [50, 0],
  )}%)`;

  return (
    <AbsoluteFill>
      {/* Left Side */}
      <AbsoluteFill
        style={{
          clipPath: leftClipPath,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: tokens.colors.surface,
        }}
      >
        <div style={{ textAlign: "center", padding: tokens.spacing.xl }}>
          <p style={{ ...tokens.type.label, color: tokens.colors.blueAccent }}>
            Centralized / Controlled
          </p>
          <p
            style={{
              ...tokens.type.heading,
              color: tokens.colors.text,
              marginTop: tokens.spacing.md,
            }}
          >
            The Alliance
          </p>
        </div>
      </AbsoluteFill>
      {/* Right Side */}
      <AbsoluteFill
        style={{
          clipPath: rightClipPath,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: tokens.colors.card,
        }}
      >
        <div style={{ textAlign: "center", padding: tokens.spacing.xl }}>
          <p style={{ ...tokens.type.label, color: tokens.colors.signalGreen }}>
            Open / Permissionless
          </p>
          <p
            style={{
              ...tokens.type.heading,
              color: tokens.colors.text,
              marginTop: tokens.spacing.md,
            }}
          >
            The Ecosystem
          </p>
        </div>
      </AbsoluteFill>
      {/* Divider */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: 4,
            height: "100%",
            backgroundColor: tokens.colors.text,
            transform: `scaleY(${progress})`,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Scene_Question: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: tokens.layout.safeMargin,
      }}
    >
      <div style={{ textAlign: "center" }}>
        <AnimatedLine delay={0}>
          <p style={{ ...tokens.type.body, color: tokens.colors.muted }}>
            Maybe this is the moment the future of AI split in two.
          </p>
        </AnimatedLine>
        <AnimatedLine delay={90}>
          <h1
            style={{
              ...tokens.type.heading,
              color: tokens.colors.text,
              marginTop: tokens.spacing.lg,
            }}
          >
            Who gets to decide
          </h1>
        </AnimatedLine>
        <AnimatedLine delay={100}>
          <h1
            style={{
              ...tokens.type.display,
              color: tokens.colors.blueAccent,
            }}
          >
            what comes next?
          </h1>
        </AnimatedLine>
      </div>
    </AbsoluteFill>
  );
};

// --- 5. CAPTIONS COMPONENT ---

const Captions: React.FC<{ transcript: Transcript }> = ({ transcript }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const currentWord = transcript.find(
    (word) => frame >= word.start * fps && frame <= word.end * fps,
  );

  return (
    <AbsoluteFill
      style={{
        bottom: tokens.layout.safeMargin,
        top: "auto",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <p
        style={{
          ...tokens.type.body,
          color: tokens.colors.text,
          backgroundColor: "rgba(8, 8, 8, 0.7)",
          padding: "10px 20px",
          textAlign: "center",
          maxWidth: "80%",
        }}
      >
        {transcript.map((word, i) => {
          const isCurrent = word === currentWord;
          const opacity = isCurrent ? 1 : 0.7;
          const color = isCurrent
            ? tokens.colors.signalGreen
            : tokens.colors.text;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                marginRight: "8px",
                opacity,
                color,
                transition: "all 150ms ease-in-out",
              }}
            >
              {word.text}
            </span>
          );
        })}
      </p>
    </AbsoluteFill>
  );
};

// --- 6. MAIN VIDEO COMPONENT ---

export const GeneratedVideo: React.FC<{
  audioFile: string;
  transcriptFile: string;
}> = ({ audioFile, transcriptFile }) => {
  const { fps } = useVideoConfig();
  const [transcript, setTranscript] = useState<Transcript | null>(null);
  const [handle] = useState(() => delayRender());

  useEffect(() => {
    fetch(transcriptFile)
      .then((res) => res.json())
      .then((data) => {
        // The provided JSON has 'speech' type, let's adapt
        const formatted = data
          .filter((d: any) => d.type === "speech")
          .flatMap((d: any) => {
            // Simple word splitting for caption effect
            const words = d.text.split(/\s+/);
            const duration = d.end - d.start;
            const wordDuration = words.length > 0 ? duration / words.length : 0;
            return words.map((word: string, i: number) => ({
              start: d.start + i * wordDuration,
              end: d.start + (i + 1) * wordDuration,
              text: word,
            }));
          });
        setTranscript(formatted);
        continueRender(handle);
      })
      .catch((err) => {
        console.error("Error fetching transcript:", err);
        continueRender(handle);
      });
  }, [transcriptFile, handle]);

  if (!transcript) {
    return null;
  }

  const scenes: Scene[] = [
    {
      from: 0,
      durationInFrames: Math.round(6.34 * fps),
      component: Scene_Hook,
      props: { companies: ["OpenAI.", "Google.", "Anthropic."] },
    },
    {
      from: Math.round(7.64 * fps),
      durationInFrames: Math.round((17.84 - 7.64) * fps),
      component: Scene_OfficialReason,
      props: {},
    },
    {
      from: Math.round(18.63 * fps),
      durationInFrames: Math.round((35.11 - 18.63) * fps),
      component: Scene_Rules,
      props: {},
    },
    {
      from: Math.round(35.91 * fps),
      durationInFrames: Math.round((42.61 - 35.91) * fps),
      component: Scene_Divide,
      props: {},
    },
    {
      from: Math.round(43.37 * fps),
      durationInFrames: Math.round((53.71 - 43.37) * fps),
      component: Scene_Question,
      props: {},
    },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg }}>
      <Audio src={staticFile(audioFile)} />

      {scenes.map((scene, index) => (
        <Sequence
          key={index}
          from={scene.from}
          durationInFrames={scene.durationInFrames}
        >
          <scene.component {...scene.props} />
        </Sequence>
      ))}

      {/* Captions disabled - no transcript overlays */}
    </AbsoluteFill>
  );
};
