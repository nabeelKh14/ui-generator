"use client";
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Easing,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

type Scene = {
  start: number;
  duration: number;
  component: React.FC<any>;
  props?: Record<string, any>;
};

// CRITICAL REQUIREMENT 3: DESIGN SYSTEM (BRAND MASTER V2)
const tokens: any = {
  colors: {
    bg: "#080808",
    surface: "#0e0e0e",
    card: "#111111",
    text: "#F0F0F0",
    muted: "#888888",
    primary: "#0033FF", // Blue Accent
    accent: "#E3120B", // Red Accent
    success: "#4DFF6E", // Signal Green
    danger: "#FF4D4D", // Signal Red
  },
  type: {
    display: {
      fontFamily: "'Syne', sans-serif",
      fontSize: "112px",
      fontWeight: 700,
      lineHeight: 1.1,
      letterSpacing: "-0.02em",
    },
    heading: {
      fontFamily: "'Syne', sans-serif",
      fontSize: "64px",
      fontWeight: 600,
      lineHeight: 1.2,
      letterSpacing: "-0.01em",
    },
    body: {
      fontFamily: "'Syne', sans-serif",
      fontSize: "32px",
      fontWeight: 400,
      lineHeight: 1.5,
    },
    label: {
      fontFamily: "'Syne Mono', monospace",
      fontSize: "20px",
      fontWeight: 500,
      textTransform: "uppercase",
      letterSpacing: "0.05em",
    },
  },
  spacing: {
    xs: "8px",
    sm: "16px",
    md: "24px",
    lg: "48px",
    xl: "64px",
    "2xl": "96px",
  },
  radius: {
    sm: "8px",
    md: "12px",
    lg: "16px",
  },
  motion: {
    fast: 0.5,
    base: 1,
    slow: 2,
    easing: Easing.bezier(0.22, 1, 0.36, 1), // Ease-out quint
  },
  layout: {
    safeMargin: "5%",
    contentWidth: "90%",
  },
};

// --- HELPER COMPONENTS ---

const Word: React.FC<{
  word: { text: string; start: number; end: number };
}> = ({ word }) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();

  const startFrame = word.start * fps;
  const endFrame = word.end * fps;

  const opacity = interpolate(
    frame,
    [startFrame - 5, startFrame, endFrame, endFrame + 5],
    [0.5, 1, 1, 0.5],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const color = interpolate(frame, [startFrame, endFrame], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const wordColor = color > 0.5 ? tokens.colors.text : tokens.colors.muted;

  return (
    <span
      style={{
        display: "inline-block",
        opacity,
        color: wordColor,
        transition: "color 150ms linear",
      }}
    >
      {word.text}{" "}
    </span>
  );
};

const Captions: React.FC<{ transcript: any[] }> = ({ transcript }) => {
  if (!transcript) return null;

  return (
    <AbsoluteFill
      style={{
        bottom: tokens.spacing.xl,
        top: "auto",
        height: "20%",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-end",
      }}
    >
      <p
        style={{
          ...tokens.type.body,
          fontSize: "40px",
          textAlign: "center",
          width: "80%",
          backgroundColor: "rgba(8, 8, 8, 0.7)",
          padding: tokens.spacing.md,
        }}
      >
        {transcript.map((word, i) => (
          <Word key={i} word={word} />
        ))}
      </p>
    </AbsoluteFill>
  );
};

const AnimatedLine: React.FC<{ progress: number }> = ({ progress }) => {
  const dashOffset = interpolate(progress, [0, 1], [500, 0]);
  return (
    <svg
      width="100%"
      height="4"
      style={{ position: "absolute", bottom: 0, left: 0 }}
    >
      <line
        x1="0"
        y1="2"
        x2="100%"
        y2="2"
        stroke={tokens.colors.accent}
        strokeWidth="4"
        strokeDasharray="500"
        strokeDashoffset={dashOffset}
      />
    </svg>
  );
};

// --- SCENE COMPONENTS ---

const HookStatement: React.FC<{
  text1: string;
  text2: string;
  text3: string;
}> = ({ text1, text2, text3 }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const createAnimation = (delay: number) => {
    const opacity = interpolate(frame, [delay, delay + 15], [0, 1], {
      easing: tokens.motion.easing,
      extrapolateRight: "clamp",
    });
    const blur = interpolate(frame, [delay, delay + 15], [20, 0], {
      easing: tokens.motion.easing,
      extrapolateRight: "clamp",
    });
    const scale = interpolate(frame, [delay, delay + 15], [1.1, 1], {
      easing: tokens.motion.easing,
      extrapolateRight: "clamp",
    });
    const exitOpacity = interpolate(
      frame,
      [durationInFrames - 15, durationInFrames],
      [1, 0],
    );
    return {
      opacity: opacity * exitOpacity,
      filter: `blur(${blur}px)`,
      transform: `scale(${scale})`,
    };
  };

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        gap: tokens.spacing.sm,
      }}
    >
      <h1
        style={{
          ...tokens.type.display,
          color: tokens.colors.text,
          margin: 0,
          ...createAnimation(0),
        }}
      >
        {text1}
      </h1>
      <h1
        style={{
          ...tokens.type.display,
          color: tokens.colors.accent,
          margin: 0,
          ...createAnimation(10),
        }}
      >
        {text2}
      </h1>
      <h1
        style={{
          ...tokens.type.display,
          color: tokens.colors.text,
          margin: 0,
          ...createAnimation(20),
        }}
      >
        {text3}
      </h1>
    </AbsoluteFill>
  );
};

const InfoCard: React.FC<{
  title: string;
  body: string;
  accentText?: string;
}> = ({ title, body, accentText }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = interpolate(frame, [0, durationInFrames], [0, 1]);
  const entrance = interpolate(progress, [0, 0.2], [0, 1], {
    easing: tokens.motion.easing,
  });
  const exit = interpolate(progress, [0.8, 1], [1, 0], {
    easing: tokens.motion.easing,
  });

  const containerY = interpolate(entrance, [0, 1], [50, 0]);
  const containerOpacity = entrance * exit;

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          width: "70%",
          backgroundColor: tokens.colors.card,
          padding: tokens.spacing.xl,
          borderRadius: tokens.radius.lg,
          opacity: containerOpacity,
          transform: `translateY(${containerY}px)`,
          border: `1px solid ${tokens.colors.surface}`,
        }}
      >
        <p
          style={{
            ...tokens.type.label,
            color: tokens.colors.primary,
            margin: `0 0 ${tokens.spacing.md} 0`,
          }}
        >
          {title}
        </p>
        <p
          style={{
            ...tokens.type.heading,
            fontSize: "48px",
            color: tokens.colors.text,
            margin: 0,
          }}
        >
          {body}
          {accentText && (
            <span style={{ color: tokens.colors.accent }}> {accentText}</span>
          )}
        </p>
      </div>
    </AbsoluteFill>
  );
};

const MetricsPulse: React.FC<{
  label: string;
  value: string;
  unit: string;
  trend: "up" | "down";
}> = ({ label, value, unit, trend }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = frame / durationInFrames;

  const entrance = interpolate(progress, [0, 0.3], [0, 1], {
    easing: tokens.motion.easing,
  });
  const exit = interpolate(progress, [0.7, 1], [1, 0], {
    easing: tokens.motion.easing,
  });
  const opacity = entrance * exit;

  const scale = interpolate(frame, [10, 20, 30], [1, 1.05, 1], {
    easing: Easing.elastic(1),
  });

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        opacity,
      }}
    >
      <p
        style={{ ...tokens.type.label, color: tokens.colors.muted, margin: 0 }}
      >
        {label}
      </p>
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          transform: `scale(${scale})`,
        }}
      >
        <h1
          style={{
            ...tokens.type.display,
            fontSize: "160px",
            color:
              trend === "down" ? tokens.colors.danger : tokens.colors.success,
            margin: 0,
          }}
        >
          {value}
        </h1>
        <span
          style={{
            ...tokens.type.heading,
            color: tokens.colors.muted,
            marginLeft: tokens.spacing.sm,
          }}
        >
          {unit}
        </span>
      </div>
    </AbsoluteFill>
  );
};

const RapidMontage: React.FC<{ items: string[] }> = ({ items }) => {
  const { durationInFrames } = useVideoConfig();
  const itemDuration = durationInFrames / items.length;

  return (
    <AbsoluteFill>
      {items.map((item, i) => (
        <Sequence
          key={item}
          from={i * itemDuration}
          durationInFrames={itemDuration}
        >
          <AbsoluteFill
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <div
              style={{
                backgroundColor: tokens.colors.card,
                padding: `${tokens.spacing.sm} ${tokens.spacing.lg}`,
                borderRadius: tokens.radius.md,
                border: `1px solid ${tokens.colors.surface}`,
              }}
            >
              <p
                style={{
                  ...tokens.type.body,
                  color: tokens.colors.text,
                  margin: 0,
                }}
              >
                {item}
              </p>
            </div>
          </AbsoluteFill>
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const CompetitorReveal: React.FC<{
  company: string;
  tech: string;
  detail: string;
}> = ({ company, tech, detail }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = frame / durationInFrames;

  const entrance = interpolate(progress, [0, 0.3], [0, 1], {
    easing: tokens.motion.easing,
  });
  const exit = interpolate(progress, [0.8, 1], [1, 0], {
    easing: tokens.motion.easing,
  });
  const opacity = entrance * exit;
  const y = interpolate(entrance, [0, 1], [30, 0]);

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      <div style={{ textAlign: "center" }}>
        <p style={{ ...tokens.type.label, color: tokens.colors.muted }}>
          {company}
        </p>
        <h2
          style={{
            ...tokens.type.display,
            fontSize: "120px",
            color: tokens.colors.accent,
            margin: 0,
          }}
        >
          {tech}
        </h2>
        <p
          style={{
            ...tokens.type.body,
            color: tokens.colors.text,
            maxWidth: "60ch",
          }}
        >
          {detail}
        </p>
      </div>
    </AbsoluteFill>
  );
};

const ConnectingTheDots: React.FC<{ items: string[] }> = ({ items }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = frame / durationInFrames;

  const stagger = 0.1;
  const totalAnimTime = 1 - (items.length - 1) * stagger;

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: tokens.spacing.lg,
      }}
    >
      {items.map((item, i) => {
        const itemProgress = interpolate(
          progress,
          [i * stagger, i * stagger + totalAnimTime],
          [0, 1],
          { extrapolateRight: "clamp" },
        );
        const opacity = interpolate(itemProgress, [0, 0.2], [0, 1]);
        const y = interpolate(itemProgress, [0, 0.2], [20, 0]);

        return (
          <React.Fragment key={item}>
            <div
              style={{
                opacity,
                transform: `translateY(${y}px)`,
                backgroundColor: tokens.colors.card,
                padding: tokens.spacing.md,
                borderRadius: tokens.radius.md,
              }}
            >
              <p style={{ ...tokens.type.body, margin: 0 }}>{item}</p>
            </div>
            {i < items.length - 1 && (
              <div style={{ opacity, transform: `translateY(${y}px)` }}>
                <p
                  style={{ ...tokens.type.body, color: tokens.colors.primary }}
                >
                  →
                </p>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

const MapAnimation: React.FC<{ from: string; to: string; label: string }> = ({
  from,
  to,
  label,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = frame / durationInFrames;

  const entrance = interpolate(progress, [0, 0.3], [0, 1], {
    easing: tokens.motion.easing,
  });
  const exit = interpolate(progress, [0.8, 1], [1, 0], {
    easing: tokens.motion.easing,
  });
  const opacity = entrance * exit;

  const lineProgress = interpolate(progress, [0.2, 0.7], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        opacity,
      }}
    >
      <p
        style={{
          ...tokens.type.label,
          color: tokens.colors.muted,
          marginBottom: tokens.spacing.lg,
        }}
      >
        {label}
      </p>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: tokens.spacing.xl,
          width: "60%",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <p style={{ ...tokens.type.body, margin: 0 }}>{from}</p>
        </div>
        <div
          style={{
            flex: 1,
            height: "2px",
            backgroundColor: tokens.colors.surface,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              height: "100%",
              width: "100%",
              backgroundColor: tokens.colors.primary,
              transform: `scaleX(${lineProgress})`,
              transformOrigin: "left",
            }}
          />
        </div>
        <div style={{ textAlign: "center" }}>
          <p style={{ ...tokens.type.body, margin: 0 }}>{to}</p>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const CTAFocus: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = frame / durationInFrames;

  const opacity = interpolate(progress, [0, 0.2], [0, 1]);
  const y = interpolate(progress, [0, 0.2], [20, 0]);

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      <h2
        style={{
          ...tokens.type.heading,
          textAlign: "center",
          maxWidth: "25ch",
        }}
      >
        {text}
      </h2>
    </AbsoluteFill>
  );
};

const LogoOutro: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = frame / durationInFrames;

  const opacity = interpolate(progress, [0, 0.2], [0, 1]);
  const y = interpolate(progress, [0, 0.2], [20, 0]);

  return (
    <AbsoluteFill
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        gap: tokens.spacing.md,
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      <div
        style={{
          width: 80,
          height: 80,
          backgroundColor: tokens.colors.primary,
          borderRadius: tokens.radius.md,
        }}
      />
      <p style={{ ...tokens.type.body }}>{text}</p>
      <p style={{ ...tokens.type.label, color: tokens.colors.muted }}>
        SUBSCRIBE FOR MORE
      </p>
    </AbsoluteFill>
  );
};

// --- SCENE CONFIGURATION ---

const scenes: Scene[] = [
  {
    start: 2.5,
    duration: 3.5,
    component: HookStatement,
    props: { text1: "Fourteen.", text2: "Billion.", text3: "Dollars." },
  },
  {
    start: 6,
    duration: 4,
    component: InfoCard,
    props: {
      title: "The Boomerang Effect",
      body: "A policy designed to protect US chip companies may cost them",
      accentText: "$14 billion.",
    },
  },
  {
    start: 16,
    duration: 6,
    component: InfoCard,
    props: {
      title: "The Strategy",
      body: "Expanded export controls on advanced semiconductors and AI hardware to China.",
      accentText: "",
    },
  },
  {
    start: 27,
    duration: 3,
    component: RapidMontage,
    props: {
      items: [
        "US Firms Brace for China Sales Hit",
        "Beijing Vows Tech Self-Reliance",
        "Global Supply Chains Rerouted",
      ],
    },
  },
  {
    start: 31,
    duration: 4,
    component: MetricsPulse,
    props: {
      label: "Projected Revenue Loss",
      value: "$14",
      unit: "Billion",
      trend: "down",
    },
  },
  {
    start: 38,
    duration: 6,
    component: CompetitorReveal,
    props: {
      company: "Shanghai Microelectronics",
      tech: "7-Nanometer",
      detail:
        "A key threshold for training powerful AI models and achieving AI sovereignty.",
    },
  },
  {
    start: 51,
    duration: 5,
    component: InfoCard,
    props: {
      title: "Unintended Consequence",
      body: "Lost American sales became the seed money for China to build the very industry we tried to suppress.",
    },
  },
  {
    start: 60,
    duration: 7,
    component: ConnectingTheDots,
    props: {
      items: [
        "Chip War",
        "Supply Chain Instability",
        "Fed Policy",
        "Your Loan",
      ],
    },
  },
  {
    start: 72,
    duration: 6,
    component: MapAnimation,
    props: {
      from: "China",
      to: "Saudi Arabia",
      label: "Bypassing the US Dollar: CBDC Energy Trade Pilot",
    },
  },
  {
    start: 84,
    duration: 6,
    component: MetricsPulse,
    props: {
      label: "Saudi Arabia AI Investment Fund",
      value: "$40",
      unit: "Billion",
      trend: "up",
    },
  },
  {
    start: 92,
    duration: 5,
    component: InfoCard,
    props: {
      title: "Washington's Response",
      body: "Doubling down by restricting AI API access and sanctioning crypto wallets.",
    },
  },
  {
    start: 102,
    duration: 5,
    component: MetricsPulse,
    props: {
      label: "Market Release Valve",
      value: "Bitcoin",
      unit: "$67k",
      trend: "up",
    },
  },
  {
    start: 116,
    duration: 6,
    component: CTAFocus,
    props: {
      text: "What happens when the boomerang comes all the way back around?",
    },
  },
  {
    start: 124,
    duration: 6,
    component: LogoOutro,
    props: { text: "Connect the dots between tech, finance, and geopolitics." },
  },
];

// --- MAIN VIDEO COMPONENT ---

export const GeneratedVideo: React.FC<{
  audioFile: string;
  transcriptFile: string;
}> = ({ audioFile, transcriptFile }) => {
  const { fps } = useVideoConfig();
  const [transcript, setTranscript] = useState<any[] | null>(null);
  const [handle] = useState(() => delayRender());

  useEffect(() => {
    fetch(transcriptFile)
      .then((res) => res.json())
      .then((data) => {
        setTranscript(data);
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

  return (
    <AbsoluteFill
      style={{ backgroundColor: tokens.colors.bg, color: tokens.colors.text }}
    >
      <Audio src={staticFile(audioFile)} />

      {scenes.map((scene, index) => {
        const startFrame = scene.start * fps;
        const durationInFrames = scene.duration * fps;
        const SceneComponent = scene.component;

        return (
          <Sequence
            key={index}
            from={startFrame}
            durationInFrames={durationInFrames}
          >
            <SceneComponent {...scene.props} />
          </Sequence>
        );
      })}

      <Captions transcript={transcript} />
    </AbsoluteFill>
  );
};
