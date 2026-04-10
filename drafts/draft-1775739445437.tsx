"use client";
import React from "react";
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
} from "remotion";

// CRITICAL REQUIREMENT 3: DESIGN SYSTEM (BRAND MASTER V2)
const tokens: any = {
  colors: {
    background: "#080808",
    surface: "#0e0e0e",
    card: "#111111",
    redAccent: "#E3120B",
    blueAccent: "#0033FF",
    signalGreen: "#4DFF6E",
    signalRed: "#FF4D4D",
    textPrimary: "#FFFFFF",
    textSecondary: "#a1a1a1",
  },
  fonts: {
    display: "'Syne', sans-serif",
    body: "'Syne', sans-serif",
    mono: "'Syne Mono', monospace",
  },
};

// Helper to convert time in seconds to frames
const timeToFrames = (time: number, fps: number) => Math.floor(time * fps);

// --- SUBTITLE COMPONENT --- //
const Word: React.FC<{
  text: string;
  start: number;
  duration: number;
}> = ({ text, start, duration }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [start, start + 5], [0, 1], {
    extrapolateRight: "clamp",
  });
  const y = interpolate(frame, [start, start + 5], [10, 0], {
    extrapolateRight: "clamp",
  });

  const isHighlighted = frame >= start && frame < start + duration;

  return (
    <span
      style={{
        display: "inline-block",
        marginRight: "0.5em",
        opacity,
        transform: `translateY(${y}px)`,
        color: isHighlighted
          ? tokens.colors.signalGreen
          : tokens.colors.textPrimary,
        transition: "color 150ms ease-in-out",
      }}
    >
      {text}
    </span>
  );
};

const Subtitles: React.FC<{ transcript: any[] }> = ({ transcript }) => {
  const { fps } = useVideoConfig();
  if (!transcript) return null;

  const speechItems = transcript.filter((item) => item.type === "speech");

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        padding: "80px",
        fontFamily: tokens.fonts.display,
        fontSize: "48px",
        lineHeight: "1.3",
        fontWeight: 700,
        textAlign: "center",
      }}
    >
      <div>
        {speechItems.map((item, i) => {
          const words = item.text.split(" ");
          const wordsWithTiming = words.map((word: string, j: number) => {
            const wordDuration = (item.end - item.start) / words.length;
            return {
              text: word,
              start: item.start + j * wordDuration,
            };
          });

          return (
            <Sequence
              key={i}
              from={timeToFrames(item.start, fps)}
              durationInFrames={timeToFrames(item.end - item.start + 0.5, fps)}
            >
              <p style={{ margin: 0 }}>
                {wordsWithTiming.map(
                  (word: { text: string; start: number }, j: number) => {
                    const wordDurationFrames = timeToFrames(
                      (item.end - item.start) / words.length,
                      fps,
                    );
                    const startFrame =
                      timeToFrames(word.start, fps) -
                      timeToFrames(item.start, fps);
                    return (
                      <Word
                        key={j}
                        text={word.text}
                        start={startFrame}
                        duration={wordDurationFrames}
                      />
                    );
                  },
                )}
              </p>
            </Sequence>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// --- SCENE COMPONENTS --- //

const Scene1_Speed: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const createPath = (offset: number, amplitude: number, frequency: number) => {
    let d = `M 0 ${height / 2}`;
    for (let i = 0; i <= width; i += 10) {
      const y =
        height / 2 +
        Math.sin((i + frame * 20 + offset) * frequency) * amplitude;
      d += ` L ${i} ${y}`;
    }
    return d;
  };

  const lineProgress = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <path
          d={createPath(0, 50, 0.02)}
          stroke={tokens.colors.signalGreen}
          strokeWidth="3"
          fill="none"
          strokeDasharray={4000}
          strokeDashoffset={interpolate(lineProgress, [0, 1], [4000, 0])}
        />
        <path
          d={createPath(100, 30, 0.03)}
          stroke={tokens.colors.signalRed}
          strokeWidth="3"
          fill="none"
          strokeDasharray={4000}
          strokeDashoffset={interpolate(lineProgress, [0, 1], [4000, 0])}
        />
      </svg>
    </AbsoluteFill>
  );
};

const Scene2_Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const cardOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateRight: "clamp",
  });
  const cardScale = interpolate(frame, [0, 20], [0.95, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          width: width * 0.7,
          height: height * 0.5,
          backgroundColor: tokens.colors.card,
          border: `1px solid ${tokens.colors.surface}`,
          borderRadius: "16px",
          opacity: cardOpacity,
          transform: `scale(${cardScale})`,
          padding: "40px",
          display: "flex",
          flexDirection: "column",
          gap: "20px",
        }}
      >
        <div style={{ display: "flex", gap: "10px" }}>
          <div
            style={{
              width: "12px",
              height: "12px",
              borderRadius: "50%",
              backgroundColor: tokens.colors.redAccent,
            }}
          />
          <div
            style={{
              width: "12px",
              height: "12px",
              borderRadius: "50%",
              backgroundColor: "#FFBF00",
            }}
          />
          <div
            style={{
              width: "12px",
              height: "12px",
              borderRadius: "50%",
              backgroundColor: tokens.colors.signalGreen,
            }}
          />
        </div>
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            style={{ display: "flex", alignItems: "center", gap: "20px" }}
          >
            <div
              style={{
                width: "120px",
                height: "24px",
                backgroundColor: tokens.colors.surface,
                borderRadius: "4px",
              }}
            />
            <div
              style={{
                flex: 1,
                height: "24px",
                backgroundColor: tokens.colors.surface,
                borderRadius: "4px",
                transformOrigin: "left",
                transform: `scaleX(${interpolate(frame, [10 + i * 5, 40 + i * 5], [0, 1], { extrapolateRight: "clamp" })})`,
              }}
            />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const FeatureCard: React.FC<{
  title: string;
  icon: React.ReactNode;
  delay: number;
}> = ({ title, icon, delay }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [delay, delay + 20], [0, 1]);
  const y = interpolate(frame, [delay, delay + 20], [20, 0]);

  return (
    <div
      style={{
        flex: 1,
        backgroundColor: tokens.colors.card,
        border: `1px solid ${tokens.colors.surface}`,
        borderRadius: "12px",
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      <div
        style={{
          color: tokens.colors.blueAccent,
          width: "32px",
          height: "32px",
        }}
      >
        {icon}
      </div>
      <p
        style={{
          fontFamily: tokens.fonts.body,
          fontSize: "24px",
          color: tokens.colors.textPrimary,
          margin: 0,
        }}
      >
        {title}
      </p>
    </div>
  );
};

const Scene3_Features: React.FC = () => {
  const features = [
    {
      title: "Track Live",
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M3 12h2l2-8 4 16 4-8 2 4h2" />
        </svg>
      ),
    },
    {
      title: "Automate Strategy",
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 20v-4M12 4v4M20 12h-4M4 12h4M17.66 6.34l-2.83 2.83M6.34 17.66l-2.83 2.83M17.66 17.66l-2.83-2.83M6.34 6.34L9.17 9.17" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      ),
    },
    {
      title: "Manage Risk",
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      ),
    },
    {
      title: "Trade Across Exchanges",
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M17 2.1l4 4-4 4" />
          <path d="M3 12.6l4-4-4-4" />
          <path d="M21 6.1H7.5a4.5 4.5 0 0 0 0 9H17" />
        </svg>
      ),
    },
  ];

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        padding: "100px",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "24px",
          width: "100%",
          height: "60%",
        }}
      >
        {features.map((feat, i) => (
          <FeatureCard
            key={i}
            title={feat.title}
            icon={feat.icon}
            delay={i * 4}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};

const StrikethroughText: React.FC<{ text: string; delay: number }> = ({
  text,
  delay,
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [delay, delay + 10], [0, 1]);
  const strikeWidth = interpolate(frame, [delay + 15, delay + 30], [0, 105]);

  return (
    <div style={{ position: "relative", opacity, display: "inline-block" }}>
      {text}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "-2.5%",
          width: `${strikeWidth}%`,
          height: "4px",
          backgroundColor: tokens.colors.redAccent,
          transform: "translateY(-50%)",
        }}
      />
    </div>
  );
};

const Scene4_Benefits: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        fontFamily: tokens.fonts.display,
        fontSize: "90px",
        fontWeight: 700,
        color: tokens.colors.textSecondary,
        display: "flex",
        gap: "1em",
      }}
    >
      <StrikethroughText text="No chaos" delay={0} />
      <StrikethroughText text="No delay" delay={20} />
    </AbsoluteFill>
  );
};

const Scene5_Tagline: React.FC = () => {
  const frame = useCurrentFrame();
  const createWord = (text: string, delay: number) => {
    const opacity = interpolate(frame, [delay, delay + 15], [0, 1]);
    const y = interpolate(frame, [delay, delay + 15], [20, 0]);
    return (
      <span
        style={{
          opacity,
          transform: `translateY(${y}px)`,
          display: "inline-block",
        }}
      >
        {text}
      </span>
    );
  };

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        fontFamily: tokens.fonts.display,
        fontSize: "90px",
        fontWeight: 700,
        color: tokens.colors.textPrimary,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "20px",
        }}
      >
        <div>{createWord("Trade smarter,", 0)}</div>
        <div>{createWord("move faster,", 15)}</div>
        <div style={{ color: tokens.colors.signalGreen }}>
          {createWord("win louder.", 30)}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene6_Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30], [0, 1]);

  return (
    <AbsoluteFill
      style={{ justifyContent: "center", alignItems: "center", opacity }}
    >
      <div style={{ textAlign: "center" }}>
        <div
          style={{
            width: "80px",
            height: "80px",
            border: `4px solid ${tokens.colors.blueAccent}`,
            borderRadius: "16px",
            margin: "0 auto 40px auto",
          }}
        />
        <h2
          style={{
            fontFamily: tokens.fonts.display,
            fontSize: "48px",
            fontWeight: 700,
            color: tokens.colors.textPrimary,
            margin: 0,
          }}
        >
          Built for traders who don't wait.
        </h2>
      </div>
    </AbsoluteFill>
  );
};

// --- SCENE DEFINITIONS --- //
const scenes = [
  { from: 0, duration: 97, component: Scene1_Speed },
  { from: 97, duration: 162, component: Scene2_Intro },
  { from: 259, duration: 258, component: Scene3_Features },
  { from: 517, duration: 112, component: Scene4_Benefits },
  { from: 629, duration: 115, component: Scene5_Tagline },
  { from: 744, duration: 156, component: Scene6_Outro },
];

// --- MAIN VIDEO COMPONENT --- //
export const GeneratedVideo: React.FC<{
  audioFile: string;
  transcriptFile: string;
}> = ({ audioFile, transcriptFile }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const [transcript, setTranscript] = React.useState<any[] | null>(null);
  const [handle] = React.useState(() => delayRender());

  React.useEffect(() => {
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
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background }}>
      <Audio src={staticFile(audioFile)} />
      {scenes.map((scene, index) => (
        <Sequence
          key={index}
          from={scene.from}
          durationInFrames={scene.duration}
        >
          <scene.component />
        </Sequence>
      ))}
      <Subtitles transcript={transcript} />
    </AbsoluteFill>
  );
};
