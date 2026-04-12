"use client";
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  staticFile,
  delayRender,
  continueRender,
  Img,
} from "remotion";
import { z } from "zod";

// Define Zod schema for transcript words
const wordSchema = z.object({
  text: z.string(),
  start: z.number(),
  end: z.number(),
});
const transcriptSchema = z.array(wordSchema);
type Transcript = z.infer<typeof transcriptSchema>;

// CRITICAL REQUIREMENT 3: DESIGN SYSTEM (figma_modern)
const tokens: any = {
  colors: {
    background: "#f8f9fa",
    primary: "#111827",
    secondary: "#6b7280",
    accents: ["#18A0FB", "#A259FF", "#F24E1E", "#1BC47D"],
  },
  typography: {
    headingFont: "'Inter Tight', sans-serif",
    bodyFont: "'Inter', sans-serif",
  },
  motion: {
    stagger: 4, // frames
  },
  ui: {
    borderRadius: "24px",
    cardPadding: "32px",
  },
};

const containerStyle: React.CSSProperties = {
  fontFamily: tokens.typography.bodyFont,
  backgroundColor: tokens.colors.background,
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  width: "100%",
  height: "100%",
};

const dotGridStyle: React.CSSProperties = {
  position: "absolute",
  width: "100%",
  height: "100%",
  backgroundImage: `radial-gradient(${tokens.colors.secondary} 1px, transparent 0)`,
  backgroundSize: "30px 30px",
  opacity: 0.1,
};

const GlassCard: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div
    style={{
      background: "rgba(255, 255, 255, 0.6)",
      backdropFilter: "blur(12px)",
      borderRadius: tokens.ui.borderRadius,
      border: "1px solid rgba(255, 255, 255, 0.2)",
      padding: tokens.ui.cardPadding,
      boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.1)",
      ...style,
    }}
  >
    {children}
  </div>
);

const easeOutElastic = (n: number) => {
  if (n === 0 || n === 1) {
    return n;
  }
  const p = 0.4;
  const s = p / 4;
  return Math.pow(2, -10 * n) * Math.sin(((n - s) * (2 * Math.PI)) / p) + 1;
};

const AnimatedElement: React.FC<{ children: React.ReactNode; delay?: number; style?: React.CSSProperties }> = ({ children, delay = 0, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const animationStart = delay;

  const opacity = interpolate(frame, [animationStart, animationStart + 15], [0, 1], {
    extrapolateRight: "clamp",
  });
  const scale = interpolate(frame, [animationStart, animationStart + 30], [0.8, 1], {
    extrapolateRight: "clamp",
    easing: easeOutElastic,
  });
  const y = interpolate(frame, [animationStart, animationStart + 30], [20, 0], {
    extrapolateRight: "clamp",
    easing: easeOutElastic,
  });

  return (
    <div style={{ opacity, transform: `translateY(${y}px) scale(${scale})`, ...style }}>
      {children}
    </div>
  );
};

// --- SCENE COMPONENTS ---

const Scene1: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ ...containerStyle, padding: "80px" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "24px", textAlign: "center" }}>
        <AnimatedElement delay={0}>
          <GlassCard style={{ padding: '20px 40px' }}>
            <h1 style={{ fontFamily: tokens.typography.headingFont, fontSize: 64, color: tokens.colors.primary, margin: 0 }}>
              AI Drama Gets Messy
            </h1>
          </GlassCard>
        </AnimatedElement>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '30px', marginTop: '40px' }}>
          <AnimatedElement delay={fps * 1.5}>
            <GlassCard style={{ textAlign: 'center' }}>
              <h2 style={{ fontFamily: tokens.typography.headingFont, fontSize: 48, color: tokens.colors.primary, margin: 0 }}>Anthropic</h2>
            </GlassCard>
          </AnimatedElement>
          <AnimatedElement delay={fps * 2}>
            <p style={{ fontFamily: tokens.typography.headingFont, fontSize: 32, color: tokens.colors.accents[2] }}>vs.</p>
          </AnimatedElement>
          <AnimatedElement delay={fps * 2.5}>
            <GlassCard style={{ textAlign: 'center' }}>
              <h2 style={{ fontFamily: tokens.typography.headingFont, fontSize: 48, color: tokens.colors.primary, margin: 0 }}>Minimax</h2>
            </GlassCard>
          </AnimatedElement>
        </div>
        <AnimatedElement delay={fps * 4}>
          <GlassCard style={{ marginTop: '30px', transform: 'perspective(1000px) rotateY(-10deg) rotateX(5deg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <p style={{ fontFamily: tokens.typography.headingFont, fontSize: 96, fontWeight: 800, color: tokens.colors.accents[0], margin: 0, textShadow: `0 0 15px ${tokens.colors.accents[0]}55` }}>24,000</p>
              <p style={{ fontSize: 48, color: tokens.colors.secondary, margin: 0 }}>accounts</p>
            </div>
          </GlassCard>
        </AnimatedElement>
      </div>
    </AbsoluteFill>
  );
};

const Scene2: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ ...containerStyle, padding: "80px", flexDirection: 'column', alignItems: 'center', gap: '40px' }}>
      <AnimatedElement delay={0}>
        <h2 style={{ fontFamily: tokens.typography.headingFont, fontSize: 52, color: tokens.colors.primary, textAlign: 'center', margin: 0, background: 'rgba(255,255,255,0.8)', padding: '10px 20px', borderRadius: '16px' }}>The Allegation: Systematic Extraction</h2>
      </AnimatedElement>
      <div style={{ display: 'flex', justifyContent: 'space-around', width: '100%', alignItems: 'stretch' }}>
        <AnimatedElement delay={fps * 1} style={{ flex: 1, margin: '0 20px' }}>
          <GlassCard style={{ height: '100%', textAlign: 'center' }}>
            <p style={{ fontSize: 120 }}>⚠️</p>
            <h3 style={{ fontFamily: tokens.typography.headingFont, fontSize: 32, color: tokens.colors.primary }}>Not Normal Usage</h3>
            <p style={{ fontSize: 24, color: tokens.colors.secondary }}>Circumventing API limits at a massive scale.</p>
          </GlassCard>
        </AnimatedElement>
        <AnimatedElement delay={fps * 1.5} style={{ flex: 1, margin: '0 20px' }}>
          <GlassCard style={{ height: '100%', textAlign: 'center' }}>
            <p style={{ fontSize: 120 }}>💾</p>
            <h3 style={{ fontFamily: tokens.typography.headingFont, fontSize: 32, color: tokens.colors.primary }}>Pulling Data</h3>
            <p style={{ fontSize: 24, color: tokens.colors.secondary }}>Large amounts of model outputs allegedly scraped.</p>
          </GlassCard>
        </AnimatedElement>
        <AnimatedElement delay={fps * 2} style={{ flex: 1, margin: '0 20px' }}>
          <GlassCard style={{ height: '100%', textAlign: 'center' }}>
            <p style={{ fontSize: 120 }}>🔬</p>
            <h3 style={{ fontFamily: tokens.typography.headingFont, fontSize: 32, color: tokens.colors.primary }}>Replicate Behavior</h3>
            <p style={{ fontSize: 24, color: tokens.colors.secondary }}>Possibly to study or reverse-engineer the model.</p>
          </GlassCard>
        </AnimatedElement>
      </div>
    </AbsoluteFill>
  );
};

const Scene3: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ ...containerStyle, padding: "80px", flexDirection: 'column', alignItems: 'center', gap: '40px' }}>
      <AnimatedElement delay={0}>
        <h2 style={{ fontFamily: tokens.typography.headingFont, fontSize: 52, color: tokens.colors.primary, textAlign: 'center' }}>Anthropic's Core Argument</h2>
      </AnimatedElement>
      <div style={{ display: 'flex', width: '90%', alignItems: 'center', justifyContent: 'center', gap: '50px' }}>
        <AnimatedElement delay={fps * 1} style={{ flex: 1 }}>
          <GlassCard style={{ border: `2px solid ${tokens.colors.accents[3]}` }}>
            <h3 style={{ fontFamily: tokens.typography.headingFont, fontSize: 32, color: tokens.colors.primary, textAlign: 'center' }}>Regular Customer</h3>
            <p style={{ fontSize: 100, textAlign: 'center', margin: '20px 0' }}>👤</p>
            <p style={{ fontSize: 24, color: tokens.colors.secondary, textAlign: 'center' }}>Normal, intended usage within service limits.</p>
          </GlassCard>
        </AnimatedElement>
        <AnimatedElement delay={fps * 1.5}>
          <p style={{ fontFamily: tokens.typography.headingFont, fontSize: 64, color: tokens.colors.secondary }}>vs.</p>
        </AnimatedElement>
        <AnimatedElement delay={fps * 2} style={{ flex: 1 }}>
          <GlassCard style={{ border: `2px solid ${tokens.colors.accents[2]}`, transform: 'scale(1.1) perspective(1000px) rotateY(5deg)' }}>
            <h3 style={{ fontFamily: tokens.typography.headingFont, fontSize: 32, color: tokens.colors.primary, textAlign: 'center' }}>Systematic Extraction</h3>
            <p style={{ fontSize: 100, textAlign: 'center', margin: '20px 0' }}>👥👥👥</p>
            <p style={{ fontSize: 24, color: tokens.colors.secondary, textAlign: 'center' }}>Thousands of accounts to bypass limits.</p>
          </GlassCard>
        </AnimatedElement>
      </div>
    </AbsoluteFill>
  );
};

const Scene4: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ ...containerStyle, padding: "80px", flexDirection: 'column', alignItems: 'center', gap: '40px' }}>
      <AnimatedElement delay={0}>
        <GlassCard style={{ transform: 'perspective(1000px) rotateX(10deg)' }}>
          <h2 style={{ fontFamily: tokens.typography.headingFont, fontSize: 52, color: tokens.colors.primary, textAlign: 'center', margin: 0, display: 'flex', alignItems: 'center', gap: '20px' }}>
            <span style={{ fontSize: 80, color: tokens.colors.accents[1] }}>!</span> Important: Allegations, Not Facts
          </h2>
        </GlassCard>
      </AnimatedElement>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', marginTop: '30px' }}>
        <AnimatedElement delay={fps * 1.5}>
          <p style={{ fontSize: 32, color: tokens.colors.secondary, textAlign: 'center', maxWidth: '800px' }}>
            Unless evidence is made public or a court confirms it...
          </p>
        </AnimatedElement>
        <AnimatedElement delay={fps * 3}>
          <GlassCard style={{ padding: '30px 50px' }}>
            <p style={{ fontFamily: tokens.typography.headingFont, fontSize: 40, color: tokens.colors.primary, margin: 0 }}>
              Treat as an <span style={{ color: tokens.colors.accents[0] }}>Ongoing Dispute</span>, not a settled case.
            </p>
          </GlassCard>
        </AnimatedElement>
      </div>
    </AbsoluteFill>
  );
};

const Scene5: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ ...containerStyle, padding: "80px", flexDirection: 'column', alignItems: 'center', gap: '40px' }}>
      <AnimatedElement delay={0}>
        <h2 style={{ fontFamily: tokens.typography.headingFont, fontSize: 52, color: tokens.colors.primary, textAlign: 'center' }}>A Major Test for the AI Era</h2>
      </AnimatedElement>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', width: '100%' }}>
        <AnimatedElement delay={fps * 1} style={{ flex: 1, maxWidth: '300px' }}>
          <GlassCard style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 80 }}>🛡️</p>
            <h3 style={{ fontFamily: tokens.typography.headingFont, fontSize: 28 }}>Protect Model Outputs</h3>
          </GlassCard>
        </AnimatedElement>
        <AnimatedElement delay={fps * 1.5} style={{ flex: 1, maxWidth: '300px' }}>
          <GlassCard style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 80 }}>📜</p>
            <h3 style={{ fontFamily: tokens.typography.headingFont, fontSize: 28 }}>Enforce Terms of Service</h3>
          </GlassCard>
        </AnimatedElement>
        <AnimatedElement delay={fps * 2} style={{ flex: 1, maxWidth: '300px' }}>
          <GlassCard style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 80 }}>⚖️</p>
            <h3 style={{ fontFamily: tokens.typography.headingFont, fontSize: 28 }}>Define Data Theft</h3>
          </GlassCard>
        </AnimatedElement>
      </div>
    </AbsoluteFill>
  );
};

// --- SUBTITLES ---

const Word: React.FC<{ item: Transcript[number] }> = ({ item }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const startFrame = item.start * fps;
  const endFrame = item.end * fps;

  const isActive = frame >= startFrame && frame < endFrame;

  const progress = interpolate(
    frame,
    [startFrame, endFrame],
    [0, 1],
    { extrapolateRight: "clamp" }
  );

  const bgColor = isActive ? tokens.colors.accents[0] : tokens.colors.primary;
  const textColor = isActive ? tokens.colors.primary : '#ffffff';
  const scale = isActive ? 1.05 : 1;
  const shadow = isActive ? `0 0 10px ${tokens.colors.accents[0]}` : 'none';

  return (
    <span
      style={{
        display: "inline-block",
        margin: "0 6px",
        padding: "4px 12px",
        borderRadius: "12px",
        backgroundColor: bgColor,
        color: textColor,
        fontSize: 36,
        fontWeight: 600,
        textAlign: "center",
        transition: "all 0.1s ease-in-out",
        transform: `scale(${scale})`,
        textShadow: shadow,
      }}
    >
      {item.text}
    </span>
  );
};

const Subtitles: React.FC<{ transcript: Transcript }> = ({ transcript }) => {
  return (
    <AbsoluteFill
      style={{
        bottom: "10%",
        top: "auto",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          width: "80%",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "center",
          gap: '10px 0',
        }}
      >
        {transcript.map((item, i) => (
          <Word key={i} item={item} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// CRITICAL REQUIREMENT 4: SCENE-BY-SCENE AUTONOMY
const scenes = [
  { start: 0, duration: 8, component: Scene1, props: {} },
  { start: 8, duration: 11, component: Scene2, props: {} },
  { start: 19, duration: 9, component: Scene3, props: {} },
  { start: 28, duration: 11, component: Scene4, props: {} },
  { start: 39, duration: 9, component: Scene5, props: {} },
];

// --- MAIN VIDEO COMPONENT ---

export const GeneratedVideo: React.FC<{ audioFile: string; transcriptFile: string }> = ({ audioFile, transcriptFile }) => {
  const { fps } = useVideoConfig();
  const [transcript, setTranscript] = useState<Transcript | null>(null);
  const [handle] = useState(() => delayRender());

  useEffect(() => {
    fetch(transcriptFile)
      .then((res) => res.json())
      .then((data) => {
        const parsedData = transcriptSchema.parse(data);
        setTranscript(parsedData);
        continueRender(handle);
      })
      .catch((err) => {
        console.error("Error fetching or parsing transcript:", err);
        continueRender(handle);
      });
  }, [transcriptFile, handle]);

  if (!transcript) {
    return null;
  }

  return (
    <AbsoluteFill style={containerStyle}>
      <AbsoluteFill>
        <div style={dotGridStyle} />
      </AbsoluteFill>
      
      <Audio src={staticFile(audioFile)} />

      {scenes.map((scene, index) => (
        <Sequence
          key={index}
          from={scene.start * fps}
          durationInFrames={scene.duration * fps}
        >
          <scene.component {...scene.props} />
        </Sequence>
      ))}

      <Subtitles transcript={transcript} />
    </AbsoluteFill>
  );
};