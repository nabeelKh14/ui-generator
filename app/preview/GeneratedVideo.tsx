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

// --- Design System: TASTE (Aggregated from taste-skill, soft-skill, minimalist-skill, redesign-skill ---
// Settings: DESIGN_VARIANCE=7, MOTION_INTENSITY=5, VISUAL_DENSITY=5
const tokens: any = {
  palette: {
    // Off-black background (not pure #000) with warm monochrome + singular accent
    background: "#0C0C0F",
    surface: "#141418", 
    primary: "#FAFAFA",
    secondary: "#A1A1AA",
    // Single accent - desaturated, <80% saturation
    accent: "#3B82F6", 
    // Muted pastels for tags/badges (minimalist-skill)
    accents: ["#3B82F6", "#10B981", "#F59E0B", "#EF4444"],
    // Tinted shadow (redesign-skill) - shadow carries background hue
    shadowColor: "rgba(12, 12, 15, 0.4)",
  },
  typography: {
    fontFamily: {
      // Premium Sans (taste-skill: NO Inter/Roboto) - use Geist, Outfit, Satoshi
      // Editorial Serif for headings (redesign-skill)
      heading: "'Geist Sans', 'Outfit', sans-serif",
      body: "'Geist Sans', 'Outfit', sans-serif",
      mono: "'Geist Mono', 'JetBrains Mono', monospace",
    },
    // Display: tight tracking, no leading (taste-skill)
    display: {
      size: "6xl",
      tracking: "-0.03em",
      leading: "1",
    },
    // Body: max-w-65ch, relaxed line-height (taste-skill)
    body: {
      maxWidth: "65ch",
      leading: "1.6",
    },
  },
  // Spring physics (soft-skill, taste-skill) - NO linear easing
  motion: {
    // Custom cubic-bezier for premium feel
    ease: "cubic-bezier(0.16, 1, 0.3, 1)",
    duration: {
      fast: "150ms",
      normal: "300ms", 
      slow: "700ms",
    },
    stagger: "80ms",
  },
  // Bento grid + asymmetry (soft-skill, minimalist-skill)
  layout: {
    borderRadius: {
      sm: "8px",
      md: "12px", 
      lg: "24px",
    },
    // 1px crisp borders (minimalist-skill)
    border: "1px solid rgba(255,255,255,0.08)",
  },
};

const globalStyles: React.CSSProperties = {
  fontFamily: tokens.typography.fontFamily.body,
  color: tokens.palette.primary,
  textAlign: "center",
};

const textGlow = (color: string) => ({
  textShadow: `0 0 5px ${color}, 0 0 10px ${color}, 0 0 15px ${color}`,
});

// --- Transcript & Captioning ---
type TranscriptWord = {
  start: number;
  end: number;
  text: string;
};

const Subtitles: React.FC<{ transcript: TranscriptWord[] }> = ({ transcript }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        bottom: "10%",
        padding: "0 5%",
      }}
    >
      <p
        style={{
          fontSize: 50,
          lineHeight: 1.3,
          ...textGlow(tokens.palette.accents[3]),
        }}
      >
        {transcript.map((word, i) => {
          const time = frame / fps;
          const isActive = time >= word.start && time <= word.end;
          const opacity = isActive ? 1 : 0.5;
          const color = isActive ? tokens.palette.accents[2] : tokens.palette.primary;

          return (
            <span key={i} style={{ opacity, color, transition: 'all 100ms ease-in-out', marginRight: '10px' }}>
              {word.text}
            </span>
          );
        })}
      </p>
    </AbsoluteFill>
  );
};

// --- Scene Components ---

const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const iconCount = 200;
  const icons = Array.from({ length: iconCount }).map((_, i) => {
    const seed = i * 123;
    const x = (seed * 17) % 100;
    const y = (seed * 29) % 100;
    const delay = (seed * 13) % 60;
    const duration = 30 + ((seed * 5) % 30);

    const opacity = interpolate(frame, [delay, delay + duration], [0, 1], {
      extrapolateRight: "clamp",
    });
    const scale = interpolate(frame, [delay, delay + duration], [0, 1.2], {
      extrapolateRight: "clamp",
    });

    return (
      <div
        key={i}
        style={{
          position: "absolute",
          left: `${x}%`,
          top: `${y}%`,
          width: 50,
          height: 50,
          backgroundColor: tokens.palette.secondary,
          borderRadius: "50%",
          opacity,
          transform: `scale(${scale})`,
          boxShadow: `0 0 15px ${tokens.palette.secondary}`,
        }}
      />
    );
  });

  const textOpacity = interpolate(frame, [180, 210], [0, 1]);
  const textScale = interpolate(frame, [180, 220], [0.8, 1.1], {
      extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.palette.background }}>
      {icons}
      <AbsoluteFill style={{ ...globalStyles, justifyContent: "center", alignItems: "center" }}>
        <h1 style={{
            fontSize: 150,
            fontFamily: tokens.typography.fontFamily.heading,
            opacity: textOpacity,
            transform: `scale(${textScale})`,
            ...textGlow(tokens.palette.accents[3])
        }}>
            24,000 accounts?
        </h1>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Scene2: React.FC = () => {
    const frame = useCurrentFrame();
    const nodeCount = 50;

    const containerScale = interpolate(frame, [0, 60], [4, 1]);
    const containerOpacity = interpolate(frame, [0, 30], [0, 1]);

    const nodes = Array.from({ length: nodeCount }).map((_, i) => {
        const seed = i * 456;
        const x = (seed * 41) % 90 + 5;
        const y = (seed * 53) % 90 + 5;
        const flickerStart = (seed * 19) % 100;
        const flicker = interpolate(frame, [flickerStart, flickerStart + 5, flickerStart + 10], [0.5, 1, 0.5], {extrapolateRight: 'clamp'});
        const labels = ["signup", "session", "prompt", "response"];
        const label = labels[i % labels.length];

        return (
            <div key={i} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, opacity: flicker }}>
                <div style={{ width: 15, height: 15, backgroundColor: tokens.palette.accents[2], borderRadius: '50%', ...textGlow(tokens.palette.accents[2]) }} />
                <p style={{ fontSize: 20, transform: 'translateY(-10px) translateX(10px)' }}>{label}</p>
            </div>
        );
    });

    return (
        <AbsoluteFill style={{ backgroundColor: tokens.palette.background, transform: `scale(${containerScale})`, opacity: containerOpacity }}>
            {nodes}
        </AbsoluteFill>
    );
};

const Scene3: React.FC = () => {
    const frame = useCurrentFrame();
    const windowCount = 30;

    const windows = Array.from({ length: windowCount }).map((_, i) => {
        const delay = i * 3;
        const opacity = interpolate(frame, [delay, delay + 15], [0, 1]);
        const scale = interpolate(frame, [delay, delay + 20], [0.5, 1]);
        const z = i * 10;
        const x = Math.sin(i * 0.5) * 200;
        const y = Math.cos(i * 0.3) * 150;

        return (
            <div key={i} style={{
                position: 'absolute',
                width: 400,
                height: 250,
                backgroundColor: 'rgba(30, 0, 60, 0.5)',
                border: `2px solid ${tokens.palette.secondary}`,
                borderRadius: 10,
                backdropFilter: 'blur(5px)',
                opacity,
                transform: `translate3d(${x}px, ${y}px, ${z}px) scale(${scale})`
            }}/>
        );
    });

    const textOpacity = interpolate(frame, [150, 180], [0, 1]);

    return (
        <AbsoluteFill style={{ backgroundColor: tokens.palette.background, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ transformStyle: 'preserve-3d', perspective: '1000px' }}>
                {windows}
            </div>
            <h2 style={{
                position: 'absolute',
                fontSize: 60,
                backgroundColor: tokens.palette.background,
                padding: '20px 40px',
                opacity: textOpacity,
                ...textGlow(tokens.palette.primary)
            }}>
                Anthropic says these were fraudulent accounts.
            </h2>
        </AbsoluteFill>
    );
};

const Scene4: React.FC = () => {
    const frame = useCurrentFrame();
    const { durationInFrames } = useVideoConfig();

    const count = Math.floor(interpolate(frame, [30, durationInFrames - 60], [0, 16000000]));
    const textOpacity = interpolate(frame, [240, 270], [0, 1]);

    const promptBoxes = Array.from({ length: 50 }).map((_, i) => {
        const seed = i * 789;
        const startY = 110 + (seed % 20);
        const endY = -10 - (seed % 20);
        const delay = (seed * 23) % 200;
        const y = interpolate(frame, [delay, delay + 150], [startY, endY]);
        const x = (seed * 31) % 100;

        return (
            <div key={i} style={{
                position: 'absolute',
                left: `${x}%`,
                top: `${y}%`,
                width: 100,
                height: 40,
                border: `1px solid ${tokens.palette.accents[0]}`,
                opacity: 0.3
            }}/>
        );
    });

    return (
        <AbsoluteFill style={{ backgroundColor: tokens.palette.background, justifyContent: 'center', alignItems: 'center' }}>
            {promptBoxes}
            <h1 style={{ fontSize: 200, fontFamily: tokens.typography.fontFamily.heading, ...textGlow(tokens.palette.accents[2]) }}>
                {count.toLocaleString()}+
            </h1>
            <h2 style={{ fontSize: 80, opacity: textOpacity, ...textGlow(tokens.palette.primary) }}>
                exchanges.
            </h2>
            <p style={{ position: 'absolute', bottom: '15%', fontSize: 30, opacity: interpolate(frame, [durationInFrames - 90, durationInFrames - 60], [0, 1]) }}>
                According to Anthropic.
            </p>
        </AbsoluteFill>
    );
};

const Scene5: React.FC = () => {
    const frame = useCurrentFrame();
    const dimOpacity = interpolate(frame, [30, 60], [1, 0.2]);
    const highlightScale = interpolate(frame, [30, 90], [1, 1.2], { extrapolateRight: 'clamp' });

    return (
        <AbsoluteFill style={{ backgroundColor: tokens.palette.background, justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ opacity: dimOpacity }}>
                {/* Placeholder for previous scene's chaotic visuals */}
                <h1 style={{ fontSize: 200, opacity: 0.5 }}>16,421,888+</h1>
                <h2 style={{ fontSize: 80, opacity: 0.5 }}>exchanges.</h2>
            </div>
            <h1 style={{
                fontSize: 180,
                fontFamily: tokens.typography.fontFamily.heading,
                transform: `scale(${highlightScale})`,
                color: tokens.palette.accents[2],
                ...textGlow(tokens.palette.accents[2])
            }}>
                MiniMax.
            </h1>
        </AbsoluteFill>
    );
};

const Scene6: React.FC = () => {
    const frame = useCurrentFrame();
    const { durationInFrames } = useVideoConfig();
    const count = Math.floor(interpolate(frame, [30, durationInFrames - 60], [0, 13000000]));
    const counterScale = interpolate(frame, [0, 20], [3, 1]);
    const counterOpacity = interpolate(frame, [0, 15], [0, 1]);

    const cards = Array.from({ length: 20 }).map((_, i) => {
        const seed = i * 111;
        const duration = 120 + (seed % 60);
        const delay = (seed * 47) % 100;
        const startFrame = frame - delay;
        const y = (startFrame % duration) / duration * 120 - 10;

        return (
            <div key={i} style={{
                position: 'absolute',
                top: `${y}%`,
                left: `${(i * 20) % 90}%`,
                width: '18%',
                height: '15%',
                backgroundColor: 'rgba(90, 24, 154, 0.3)',
                border: `1px solid ${tokens.palette.accents[1]}`,
                borderRadius: 8,
            }}/>
        );
    });

    const textOpacity = interpolate(frame, [durationInFrames - 90, durationInFrames - 60], [0, 1]);

    return (
        <AbsoluteFill style={{ backgroundColor: tokens.palette.background, overflow: 'hidden' }}>
            {cards}
            <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(16, 0, 43, 0.7)' }}>
                <h1 style={{ fontSize: 180, opacity: counterOpacity, transform: `scale(${counterScale})`, ...textGlow(tokens.palette.accents[2]) }}>
                    {count.toLocaleString()}+
                </h1>
                <h2 style={{ fontSize: 50, opacity: textOpacity, marginTop: 20 }}>
                    Anthropic says MiniMax accounted for most of it.
                </h2>
            </AbsoluteFill>
        </AbsoluteFill>
    );
};

const Scene7: React.FC = () => {
    const frame = useCurrentFrame();
    const layers = ["outputs", "patterns", "reasoning", "behavior"];
    
    const layerElements = layers.map((label, i) => {
        const z = interpolate(frame, [i * 10, i * 10 + 60], [0, (3 - i) * 80]);
        const opacity = interpolate(frame, [i * 10, i * 10 + 30], [0, 1]);
        return (
            <div key={label} style={{
                position: 'absolute',
                width: '60%',
                height: '70%',
                border: `3px solid ${tokens.palette.accents[i % 4]}`,
                borderRadius: 15,
                opacity,
                transform: `perspective(1000px) translateZ(${z}px)`,
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'flex-start'
            }}>
                <p style={{ padding: 20, fontSize: 40, color: tokens.palette.accents[i % 4], ...textGlow(tokens.palette.accents[i % 4]) }}>{label}</p>
            </div>
        );
    });

    const textBurst = (text: string, startFrame: number) => {
        const opacity = interpolate(frame, [startFrame, startFrame + 5, startFrame + 30, startFrame + 35], [0, 1, 1, 0]);
        return <h2 style={{ fontSize: 70, opacity, position: 'absolute', ...textGlow(tokens.palette.primary) }}>{text}</h2>;
    };

    return (
        <AbsoluteFill style={{ backgroundColor: tokens.palette.background, justifyContent: 'center', alignItems: 'center' }}>
            {layerElements}
            {textBurst("Not just traffic.", 200)}
            {textBurst("Alleged extraction.", 250)}
            {textBurst("At scale.", 300)}
        </AbsoluteFill>
    );
};

const Scene8: React.FC = () => {
    const frame = useCurrentFrame();
    const speed = interpolate(frame, [0, 300], [200, 50]); // duration gets shorter
    const progress = (frame % speed) / speed;
    const x = interpolate(progress, [0, 1], [110, -110]);

    const items = Array.from({ length: 5 }).map((_, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', position: 'absolute', left: `${x + i * 50}%`, top: '40%' }}>
            <div style={{ width: 100, height: 100, border: `2px solid ${tokens.palette.accents[2]}`, borderRadius: 10 }}><p>Prompt</p></div>
            <div style={{ width: 100, height: 2, backgroundColor: tokens.palette.primary, margin: '0 20px' }} />
            <div style={{ width: 100, height: 100, backgroundColor: tokens.palette.accents[2], color: tokens.palette.background, borderRadius: 10 }}><p>Answer</p></div>
        </div>
    ));

    const flashWord = (text: string, startFrame: number) => {
        const opacity = interpolate(frame, [startFrame, startFrame + 5, startFrame + 20, startFrame + 25], [0, 1, 1, 0]);
        const scale = interpolate(frame, [startFrame, startFrame + 25], [0.8, 1.2]);
        return <h1 style={{ fontSize: 120, opacity, transform: `scale(${scale})`, ...textGlow(tokens.palette.accents[3]) }}>{text}</h1>;
    };

    return (
        <AbsoluteFill style={{ backgroundColor: tokens.palette.background, justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
            <div style={{ width: '100%', height: '100%', position: 'relative' }}>{items}</div>
            <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', gap: 40 }}>
                {flashWord("learn", 330)}
                {flashWord("copy", 360)}
                {flashWord("repeat", 390)}
                {flashWord("scale", 420)}
            </AbsoluteFill>
        </AbsoluteFill>
    );
};

const Scene9: React.FC = () => {
    const frame = useCurrentFrame();
    
    const Highlight: React.FC<{children: React.ReactNode, delay: number}> = ({ children, delay }) => {
        const width = interpolate(frame, [delay, delay + 20], [0, 100]);
        return (
            <span style={{
                backgroundImage: `linear-gradient(to top, rgba(255, 229, 0, 0.7) ${width}%, transparent ${width}%)`,
                backgroundSize: '100% 100%',
                backgroundRepeat: 'no-repeat',
            }}>
                {children}
            </span>
        );
    };

    const textOpacity = interpolate(frame, [270, 300], [0, 1]);

    return (
        <AbsoluteFill style={{ backgroundColor: '#F5F5F5', color: '#111', fontFamily: "'Times New Roman', serif", padding: '10%' }}>
            <p style={{ fontSize: 60, lineHeight: 1.8 }}>
                The plaintiff <Highlight delay={30}>alleges</Highlight> that the defendant created numerous <Highlight delay={90}>fraudulent accounts</Highlight> for the purpose of model <Highlight delay={150}>distillation</Highlight>, a process of training a smaller model by copying a larger one.
            </p>
            <p style={{
                position: 'absolute',
                bottom: '10%',
                left: '10%',
                fontSize: 40,
                fontFamily: tokens.typography.fontFamily.body,
                color: '#333',
                opacity: textOpacity
            }}>
                These are allegations, not proven facts.
            </p>
        </AbsoluteFill>
    );
};

const Scene10: React.FC = () => {
    const frame = useCurrentFrame();
    const cursorBlink = Math.floor(frame / 15) % 2 === 0 ? 1 : 0;
    const text = "The AI war may be fought one prompt at a time.";
    const charsToShow = interpolate(frame, [60, 200], [0, text.length], { extrapolateRight: 'clamp' });

    const pullBackScale = interpolate(frame, [0, 45], [10, 1]);
    const pullBackOpacity = interpolate(frame, [0, 30], [0, 1]);

    return (
        <AbsoluteFill style={{ backgroundColor: tokens.palette.background, justifyContent: 'center', alignItems: 'center', ...globalStyles }}>
            <div style={{ transform: `scale(${pullBackScale})`, opacity: pullBackOpacity }}>
                <p style={{ fontSize: 80, fontFamily: tokens.typography.fontFamily.body }}>
                    {text.substring(0, charsToShow)}
                    <span style={{ width: 10, height: 80, backgroundColor: tokens.palette.primary, display: 'inline-block', opacity: cursorBlink, marginLeft: 5 }} />
                </p>
            </div>
        </AbsoluteFill>
    );
};

// --- Scene Definitions ---
const scenes = [
  { start: 0, duration: 346, component: Scene1, props: {} }, // 11.53s
  { start: 346, duration: 314, component: Scene2, props: {} }, // 10.47s
  { start: 660, duration: 357, component: Scene3, props: {} }, // 11.9s
  { start: 1017, duration: 690, component: Scene4, props: {} }, // 23s
  { start: 1707, duration: 1425, component: Scene5, props: {} }, // 47.5s
  { start: 3132, duration: 465, component: Scene6, props: {} }, // 15.5s
  { start: 3597, duration: 429, component: Scene7, props: {} }, // 14.3s
  { start: 4026, duration: 468, component: Scene8, props: {} }, // 15.6s
  { start: 4494, duration: 1596, component: Scene9, props: {} }, // 53.2s
  { start: 6090, duration: 300, component: Scene10, props: {} }, // 10s
];

// --- Main Video Component ---
export const GeneratedVideo: React.FC<{ audioFile: string; transcriptFile: string; transcriptData?: TranscriptWord[] }> = ({ audioFile, transcriptFile, transcriptData: transcriptDataProp }) => {
  const { fps } = useVideoConfig();
  const [transcript, setTranscript] = useState<TranscriptWord[] | null>(transcriptDataProp || null);
  const [handle] = useState(() => delayRender());

  useEffect(() => {
    if (transcriptDataProp) {
      setTranscript(transcriptDataProp);
      continueRender(handle);
    } else if (transcriptFile) {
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
    } else {
       continueRender(handle);
    }
  }, [transcriptFile, transcriptDataProp, handle]);

  if (!transcript) {
    return null;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.palette.background }}>
      <Audio src={staticFile(audioFile)} />
      
      {scenes.map((scene, index) => (
        <Sequence key={index} from={scene.start} durationInFrames={scene.duration}>
          <scene.component {...scene.props} />
        </Sequence>
      ))}

      <Subtitles transcript={transcript} />
    </AbsoluteFill>
  );
};