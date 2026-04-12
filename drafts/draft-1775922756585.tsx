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
} from "remotion";

// --- Design System Tokens ---
const tokens: any = {
  bloomberg_terminal: {
    palette: {
      background: "#101010",
      primary: "#00FF41",
      secondary: "#00B32D",
      accent: "#FFFFFF",
    },
    typography: {
      fontFamily: "'Fira Code', 'Courier New', monospace",
      style: "raw_data_stream",
    },
    motion: {
      style: "glitchy_and_instant",
    },
    emphasis: {
      style: "inverse_video_or_highlight_block",
    },
  },
};

const style = tokens.bloomberg_terminal;

// --- Helper Components ---

const GlitchText: React.FC<{ text: string; style?: React.CSSProperties }> = ({ text, style: customStyle }) => {
  const frame = useCurrentFrame();
  const textToShow =
    Math.random() > 0.95 ? text.split("").sort(() => 0.5 - Math.random()).join("") : text;
  const opacity = Math.random() > 0.05 ? 1 : 0.5;
  return <div style={{ ...customStyle, opacity }}>{textToShow}</div>;
};

const BlinkingCursor: React.FC<{ style?: React.CSSProperties }> = ({ style: customStyle }) => {
  const frame = useCurrentFrame();
  const opacity = Math.floor(frame / 10) % 2 === 0 ? 1 : 0;
  return (
    <span
      style={{
        display: "inline-block",
        width: "1ch",
        height: "1.2em",
        backgroundColor: style.palette.primary,
        marginLeft: "4px",
        verticalAlign: "middle",
        opacity,
        ...customStyle,
      }}
    />
  );
};

// --- Scene Components ---

const Scene1_Accounts: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const iconCount = 200;
  const icons = Array.from({ length: iconCount }).map((_, i) => {
    const x = (i * 137) % width;
    const y = (i * 251) % height;
    const delay = i * 0.1;
    const opacity = interpolate(frame, [delay, delay + 10], [0, 1], {
      extrapolateRight: "clamp",
    });
    const scale = interpolate(frame, [delay, delay + 10], [0, 1], {
      extrapolateRight: "clamp",
    });
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: 40,
          height: 40,
          borderRadius: "50%",
          backgroundColor: style.palette.secondary,
          opacity: opacity * 0.3,
          transform: `scale(${scale})`,
        }}
      />
    );
  });

  const textOpacity = interpolate(frame, [150, 180], [0, 1]);
  const textScale = interpolate(frame, [150, 180], [0.8, 1]);

  return (
    <AbsoluteFill style={{ backgroundColor: style.palette.background }}>
      {icons}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <h1
          style={{
            fontFamily: style.typography.fontFamily,
            color: style.palette.primary,
            fontSize: "100px",
            fontWeight: 700,
            textShadow: `0 0 10px ${style.palette.primary}`,
            opacity: textOpacity,
            transform: `scale(${textScale})`,
          }}
        >
          24,000 accounts?
        </h1>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Scene2_Network: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const nodeCount = 50;
  const nodes = Array.from({ length: nodeCount }).map((_, i) => {
    const x = ((i * 173) % 100) + "%";
    const y = ((i * 271) % 100) + "%";
    const delay = i * 2;
    const opacity = interpolate(frame, [delay, delay + 20], [0, 1]);
    const labels = ["signup", "session", "prompt", "response", "auth", "token"];
    const label = labels[i % labels.length];
    const flicker = Math.random() > 0.1 ? 1 : 0;

    return (
      <div key={i} style={{ position: "absolute", left: x, top: y, opacity }}>
        <div
          style={{
            width: 10,
            height: 10,
            backgroundColor: style.palette.primary,
            borderRadius: "50%",
          }}
        />
        <div
          style={{
            color: style.palette.secondary,
            fontSize: 16,
            fontFamily: style.typography.fontFamily,
            opacity: flicker,
            marginTop: 5,
          }}
        >
          {label}
        </div>
      </div>
    );
  });

  const punchThrough = interpolate(frame, [0, 60], [1, 5]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: style.palette.background,
        transform: `scale(${punchThrough})`,
        opacity: interpolate(frame, [0, 30], [0, 1]),
      }}
    >
      {nodes}
    </AbsoluteFill>
  );
};

const Scene3_ChatInterfaces: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const windowCount = 20;
  const windows = Array.from({ length: windowCount }).map((_, i) => {
    const delay = i * 5;
    const progress = interpolate(frame, [delay, delay + 30], [0, 1], {
      extrapolateRight: "clamp",
    });
    const x = ((i * 113) % 80) + 10;
    const y = ((i * 157) % 80) + 10;
    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: `${x}%`,
          top: `${y}%`,
          width: `${interpolate(progress, [0, 1], [0, 40])}%`,
          height: `${interpolate(progress, [0, 1], [0, 50])}%`,
          border: `2px solid ${style.palette.secondary}`,
          backgroundColor: `${style.palette.background}aa`,
          opacity: progress,
          transform: `translate(-50%, -50%) scale(${interpolate(progress, [0, 1], [0.5, 1])})`,
        }}
      />
    );
  });

  const textOpacity = interpolate(frame, [200, 230], [0, 1]);

  return (
    <AbsoluteFill style={{ backgroundColor: style.palette.background }}>
      {windows}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: 40,
          textAlign: "center",
        }}
      >
        <h2
          style={{
            fontFamily: style.typography.fontFamily,
            color: style.palette.primary,
            fontSize: "60px",
            backgroundColor: style.palette.background,
            padding: "10px 20px",
            opacity: textOpacity,
            textShadow: `0 0 8px ${style.palette.primary}`,
          }}
        >
          Anthropic says these were fraudulent accounts.
        </h2>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Scene4_Counter16M: React.FC = () => {
  const frame = useCurrentFrame();
  const durationInFrames = 24 * 30;

  const count = interpolate(frame, [30, durationInFrames - 120], [0, 16000000], {
    extrapolateRight: "clamp",
  });
  const displayedCount = Math.floor(count).toLocaleString();

  const textOpacity = interpolate(frame, [durationInFrames - 90, durationInFrames - 60], [0, 1]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: style.palette.background,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          fontFamily: style.typography.fontFamily,
          color: style.palette.primary,
          fontSize: "150px",
          fontWeight: 700,
          textShadow: `0 0 15px ${style.palette.primary}`,
        }}
      >
        {displayedCount}+
      </div>
      <h2
        style={{
          fontFamily: style.typography.fontFamily,
          color: style.palette.primary,
          fontSize: "80px",
          marginTop: 20,
          opacity: textOpacity,
        }}
      >
        exchanges.
      </h2>
      <p
        style={{
          fontFamily: style.typography.fontFamily,
          color: style.palette.secondary,
          fontSize: "30px",
          position: "absolute",
          bottom: 50,
          opacity: interpolate(frame, [durationInFrames - 30, durationInFrames], [0, 1]),
        }}
      >
        According to Anthropic.
      </p>
    </AbsoluteFill>
  );
};

const Scene5_HighlightMiniMax: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30], [0, 1]);
  const highlightProgress = interpolate(frame, [60, 90], [0, 1], {
    extrapolateRight: "clamp",
  });

  const words = ["EVERYTHING", "ON", "SCREEN", "SUDDENLY", "LOCKS", "IN", "PLACE"];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: style.palette.background,
        justifyContent: "center",
        alignItems: "center",
        opacity,
      }}
    >
      <div style={{ opacity: 1 - highlightProgress, transition: 'opacity 0.2s' }}>
        {words.map((word, i) => (
          <GlitchText
            key={i}
            text={word}
            style={{
              display: "inline-block",
              margin: "10px",
              fontFamily: style.typography.fontFamily,
              color: style.palette.secondary,
              fontSize: "50px",
            }}
          />
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          fontFamily: style.typography.fontFamily,
          color: style.palette.background,
          backgroundColor: style.palette.primary,
          fontSize: "120px",
          fontWeight: 700,
          padding: "10px 30px",
          opacity: highlightProgress,
          transform: `scale(${interpolate(highlightProgress, [0, 1], [0.5, 1])})`,
        }}
      >
        MiniMax
      </div>
    </AbsoluteFill>
  );
};

const Scene6_Counter13M: React.FC = () => {
    const frame = useCurrentFrame();
    const { height } = useVideoConfig();
    const durationInFrames = 14 * 30;

    const count = interpolate(frame, [30, durationInFrames - 90], [0, 13000000], {
        extrapolateRight: "clamp",
    });
    const displayedCount = Math.floor(count).toLocaleString();

    const cardCount = 20;
    const cardScroll = interpolate(frame, [0, durationInFrames], [0, -height * 3]);

    const cards = Array.from({ length: cardCount }).map((_, i) => (
        <div key={i} style={{
            width: '80%',
            padding: '20px',
            border: `1px solid ${style.palette.secondary}`,
            margin: '20px auto',
            backgroundColor: `${style.palette.background}cc`,
        }}>
            <p style={{color: style.palette.secondary, margin: 0}}>AI OUTPUT #{1337 + i}</p>
        </div>
    ));

    return (
        <AbsoluteFill style={{ backgroundColor: style.palette.background, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', width: '100%', transform: `translateY(${cardScroll}px)` }}>
                {cards}
                {cards}
                {cards}
            </div>
            <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', flexDirection: 'column', backgroundColor: `${style.palette.background}dd` }}>
                <div style={{
                    fontFamily: style.typography.fontFamily,
                    color: style.palette.primary,
                    fontSize: '150px',
                    fontWeight: 700,
                    textShadow: `0 0 15px ${style.palette.primary}`,
                    backgroundColor: style.palette.background,
                    padding: '20px 40px',
                    border: `2px solid ${style.palette.primary}`
                }}>
                    {displayedCount}+
                </div>
                <p style={{
                    fontFamily: style.typography.fontFamily,
                    color: style.palette.accent,
                    fontSize: '40px',
                    marginTop: 40,
                    opacity: interpolate(frame, [durationInFrames - 60, durationInFrames - 30], [0, 1]),
                    backgroundColor: style.palette.background,
                    padding: '10px'
                }}>
                    Anthropic says MiniMax accounted for most of it.
                </p>
            </AbsoluteFill>
        </AbsoluteFill>
    );
};

const Scene7_Layers: React.FC = () => {
    const frame = useCurrentFrame();
    const durationInFrames = 13 * 30;

    const layers = ["outputs", "patterns", "reasoning", "behavior"];
    const layerElements = layers.map((layer, i) => {
        const progress = interpolate(frame, [i * 20, i * 20 + 60], [0, 1], { extrapolateRight: 'clamp' });
        return (
            <div key={layer} style={{
                position: 'absolute',
                width: '70%',
                height: '60%',
                border: `2px solid ${style.palette.secondary}`,
                backgroundColor: `${style.palette.background}aa`,
                transform: `translate(${(i - 1.5) * 100 * progress}px, ${(i - 1.5) * 50 * progress}px)`,
                opacity: progress,
            }}>
                <div style={{
                    color: style.palette.primary,
                    fontFamily: style.typography.fontFamily,
                    fontSize: 30,
                    padding: 20,
                    writingMode: 'vertical-rl',
                    textTransform: 'uppercase',
                }}>{layer}</div>
            </div>
        );
    });

    const bursts = ["Not just traffic.", "Alleged extraction.", "At scale."];
    const burstElements = bursts.map((text, i) => {
        const appear = interpolate(frame, [180 + i * 40, 190 + i * 40], [0, 1]);
        const disappear = interpolate(frame, [210 + i * 40, 220 + i * 40], [1, 0]);
        return (
            <h2 key={text} style={{
                fontFamily: style.typography.fontFamily,
                color: style.palette.primary,
                fontSize: 60,
                opacity: Math.min(appear, disappear),
                textShadow: `0 0 10px ${style.palette.primary}`,
            }}>{text}</h2>
        );
    });

    return (
        <AbsoluteFill style={{ backgroundColor: style.palette.background, justifyContent: 'center', alignItems: 'center' }}>
            {layerElements}
            <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', flexDirection: 'column', gap: '20px' }}>
                {burstElements}
            </AbsoluteFill>
        </AbsoluteFill>
    );
};

const Scene8_Conveyor: React.FC = () => {
    const frame = useCurrentFrame();
    const durationInFrames = 15 * 30;
    const speed = interpolate(frame, [0, durationInFrames], [0, 1]);
    const scroll = (frame * speed * 5) % 200;

    const items = Array.from({ length: 20 }).map((_, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', margin: '0 20px' }}>
            <div style={{ border: `1px solid ${style.palette.secondary}`, padding: '10px 20px', color: style.palette.secondary }}>PROMPT</div>
            <div style={{ width: 50, height: 2, backgroundColor: style.palette.secondary, margin: '0 10px' }} />
            <div style={{ border: `1px solid ${style.palette.primary}`, padding: '10px 20px', color: style.palette.primary }}>ANSWER</div>
        </div>
    ));

    const words = ["learn", "copy", "repeat", "scale"];
    const wordElements = words.map((text, i) => {
        const progress = interpolate(frame, [durationInFrames - 120 + i * 20, durationInFrames - 100 + i * 20], [0, 1]);
        return (
            <h2 key={text} style={{
                fontFamily: style.typography.fontFamily,
                color: style.palette.primary,
                fontSize: 80,
                margin: '0 20px',
                opacity: progress,
                transform: `scale(${interpolate(progress, [0, 1], [0.5, 1])})`,
                textShadow: `0 0 10px ${style.palette.primary}`,
            }}>{text}</h2>
        );
    });

    return (
        <AbsoluteFill style={{ backgroundColor: style.palette.background, overflow: 'hidden' }}>
            <div style={{ display: 'flex', position: 'absolute', top: '30%', left: 0, transform: `translateX(${-scroll}px)` }}>
                {items}
            </div>
            <div style={{ display: 'flex', position: 'absolute', top: '50%', left: 0, transform: `translateX(${-scroll * 1.2}px)` }}>
                {items}
            </div>
            <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', flexDirection: 'row' }}>
                {wordElements}
            </AbsoluteFill>
        </AbsoluteFill>
    );
};

const Scene9_Legal: React.FC = () => {
    const frame = useCurrentFrame();
    const durationInFrames = 15 * 30;

    const Highlight: React.FC<{ children: React.ReactNode }> = ({ children }) => (
        <span style={{ backgroundColor: style.palette.primary, color: style.palette.background, padding: '0 5px' }}>{children}</span>
    );

    const textOpacity = interpolate(frame, [0, 30], [0, 1]);
    const disclaimerOpacity = interpolate(frame, [durationInFrames - 90, durationInFrames - 60], [0, 1]);

    return (
        <AbsoluteFill style={{ backgroundColor: style.palette.background, justifyContent: 'center', alignItems: 'center', fontFamily: style.typography.fontFamily, color: style.palette.secondary, fontSize: 40, padding: 50 }}>
            <div style={{ opacity: textOpacity, lineHeight: 2 }}>
                The plaintiff <Highlight>alleges</Highlight> that the defendant created numerous <Highlight>fraudulent accounts</Highlight> for the purpose of model <Highlight>distillation</Highlight>, a process of using a sophisticated model to train a smaller one. This activity constitutes a breach of the terms of service...
            </div>
            <div style={{
                position: 'absolute',
                bottom: 50,
                color: style.palette.accent,
                fontSize: 40,
                opacity: disclaimerOpacity,
                backgroundColor: style.palette.background,
                padding: '10px 20px',
                border: `1px solid ${style.palette.accent}`
            }}>
                These are allegations, not proven facts.
            </div>
        </AbsoluteFill>
    );
};

const Scene10_Finale: React.FC = () => {
    const frame = useCurrentFrame();
    const durationInFrames = 49 * 30;

    const pullBackProgress = interpolate(frame, [0, 60], [0, 1], { extrapolateRight: 'clamp' });
    const finalLine = "The AI war may be fought one prompt at a time.";
    const typingProgress = interpolate(frame, [120, 120 + finalLine.length * 2], [0, finalLine.length], { extrapolateRight: 'clamp' });

    return (
        <AbsoluteFill style={{ backgroundColor: style.palette.background, justifyContent: 'center', alignItems: 'center' }}>
            <div style={{
                opacity: 1 - pullBackProgress,
                transform: `scale(${1 + pullBackProgress * 5})`,
                fontSize: 100,
                color: style.palette.primary
            }}>
                ...
            </div>
            <div style={{
                opacity: pullBackProgress,
                fontFamily: style.typography.fontFamily,
                color: style.palette.primary,
                fontSize: 50
            }}>
                <span>{finalLine.substring(0, Math.floor(typingProgress))}</span>
                {typingProgress < finalLine.length && <BlinkingCursor />}
            </div>
        </AbsoluteFill>
    );
};

// --- Subtitles Component ---
interface Word {
  text: string;
  start: number;
  end: number;
}

const Subtitles: React.FC<{ transcript: Word[] }> = ({ transcript }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        bottom: "10%",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          width: "80%",
          textAlign: "center",
          lineHeight: 1.3,
        }}
      >
        {transcript.map((word, i) => {
          const startFrame = word.start * fps;
          const endFrame = word.end * fps;
          const isActive = frame >= startFrame && frame <= endFrame;

          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                fontFamily: style.typography.fontFamily,
                fontSize: "48px",
                fontWeight: 500,
                margin: "0 6px",
                color: isActive ? style.palette.background : style.palette.primary,
                backgroundColor: isActive ? style.palette.primary : "transparent",
                transition: "color 0.1s, background-color 0.1s",
                padding: '0 5px',
              }}
            >
              {word.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// --- Main Video Component ---

const scenes = [
  { start: 0, duration: 11, component: Scene1_Accounts },
  { start: 11, duration: 11, component: Scene2_Network },
  { start: 22, duration: 13, component: Scene3_ChatInterfaces },
  { start: 35, duration: 24, component: Scene4_Counter16M },
  { start: 59, duration: 9, component: Scene5_HighlightMiniMax },
  { start: 68, duration: 14, component: Scene6_Counter13M },
  { start: 82, duration: 13, component: Scene7_Layers },
  { start: 95, duration: 15, component: Scene8_Conveyor },
  { start: 110, duration: 15, component: Scene9_Legal },
  { start: 125, duration: 49, component: Scene10_Finale },
];

export const GeneratedVideo: React.FC<{ audioFile: string; transcriptFile: string }> = ({ audioFile, transcriptFile }) => {
  const { fps } = useVideoConfig();
  const [transcript, setTranscript] = useState<Word[] | null>(null);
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
    <AbsoluteFill style={{ backgroundColor: style.palette.background }}>
      <AbsoluteFill>
        <div style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.2), rgba(0,0,0,0.2) 1px, transparent 1px, transparent 3px)',
            opacity: 0.3,
            zIndex: 1,
            pointerEvents: 'none'
        }} />
      </AbsoluteFill>
      <Audio src={staticFile(audioFile)} />
      {scenes.map((scene, index) => (
        <Sequence
          key={index}
          from={scene.start * fps}
          durationInFrames={scene.duration * fps}
        >
          <scene.component />
        </Sequence>
      ))}
      <Subtitles transcript={transcript} />
    </AbsoluteFill>
  );
};
