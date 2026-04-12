"use client";
import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  spring,
  Img,
} from "remotion";

// --- Design System Tokens (gay_ishaan) ---
const tokens: any = {
  colors: {
    background: "#050505",
    text: "#E0E0E0",
    accent: "#FF003C",
    secondary: "#A0A0A0",
    darkAccent: "#80001E",
  },
  typography: {
    fontFamily: `"Roboto Mono", "Courier New", monospace`,
    fontSize: {
      base: "48px",
      large: "72px",
      xlarge: "120px",
    },
    fontWeight: {
      regular: 400,
      bold: 700,
    },
  },
};

// --- Helper Components ---

const GlitchText: React.FC<{ text: string; style?: React.CSSProperties }> = ({ text, style }) => {
  const frame = useCurrentFrame();
  const random = Math.sin(frame * 10) * 5;
  const glitchStyle: React.CSSProperties = {
    textShadow: `${random}px 0px 0px ${tokens.colors.accent}, ${-random}px 0px 0px #00FFFF`,
    clipPath: `inset(${Math.random() * 100}% 0 ${Math.random() * 100}% 0)`,
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    ...style,
  };
  return (
    <div style={{ position: 'relative', ...style }}>
      <span style={style}>{text}</span>
      <span style={glitchStyle}>{text}</span>
      <span style={{...glitchStyle, clipPath: `inset(${Math.random() * 100}% 0 ${Math.random() * 100}% 0)`}}>{text}</span>
    </div>
  );
};

const AnimatedNumber: React.FC<{ from: number; to: number }> = ({ from, to }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = spring({
    frame,
    fps: 30,
    config: { stiffness: 50, damping: 20 },
    durationInFrames,
  });
  const value = interpolate(progress, [0, 1], [from, to]);
  return <span>{Math.round(value).toLocaleString()}</span>;
};

// --- Scene Components ---

const Scene_Intro: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background, justifyContent: "center", alignItems: "center" }}>
      {/* Visuals are handled by captions */}
    </AbsoluteFill>
  );
};

const Scene_Allegedly: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({ frame, fps, from: 0.5, to: 1.2, durationInFrames: 30 });
  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background, justifyContent: "center", alignItems: "center" }}>
      <div style={{
        transform: `scale(${scale})`,
        opacity,
        color: tokens.colors.accent,
        fontFamily: tokens.typography.fontFamily,
        fontSize: tokens.typography.fontSize.xlarge,
        fontWeight: tokens.typography.fontWeight.bold,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        border: `4px solid ${tokens.colors.accent}`,
        padding: '20px 40px',
      }}>
        ALLEGEDLY
      </div>
    </AbsoluteFill>
  );
};

const Scene_UI: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 15], [0, 1]);
  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background, justifyContent: "center", alignItems: "center", opacity }}>
      <div style={{
        width: '80%',
        height: '60%',
        border: `2px solid ${tokens.colors.secondary}`,
        borderRadius: '8px',
        backgroundColor: '#111',
        boxShadow: `0 0 20px ${tokens.colors.darkAccent}`,
        display: 'flex',
        padding: '20px',
      }}>
        <div style={{ width: '25%', borderRight: `1px solid ${tokens.colors.secondary}` }}>
          {[...Array(5)].map((_, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', marginBottom: '15px', opacity: Math.sin(frame * 0.1 + i) * 0.5 + 0.5 }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: tokens.colors.secondary, marginRight: '10px' }} />
              <div style={{ width: '70%', height: '20px', backgroundColor: tokens.colors.secondary, borderRadius: '4px' }} />
            </div>
          ))}
        </div>
        <div style={{ flex: 1, paddingLeft: '20px', color: tokens.colors.text, fontFamily: tokens.typography.fontFamily }}>
          <p>&gt; Anthropic alleges massive scale fraudulent use...</p>
          <p>&gt; Targets: MiniMax, DeepSeek, Moonshot</p>
          <p style={{ opacity: frame % 30 < 15 ? 1 : 0 }}>_</p>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene_Counter: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background, justifyContent: "center", alignItems: "center" }}>
      <div style={{
        color: tokens.colors.accent,
        fontFamily: tokens.typography.fontFamily,
        fontSize: '150px',
        fontWeight: tokens.typography.fontWeight.bold,
        textShadow: `0 0 15px ${tokens.colors.accent}`,
      }}>
        <AnimatedNumber from={0} to={16000000} />
      </div>
      <div style={{
        color: tokens.colors.text,
        fontFamily: tokens.typography.fontFamily,
        fontSize: '40px',
        marginTop: '20px',
        textTransform: 'uppercase',
      }}>
        Exchanges
      </div>
    </AbsoluteFill>
  );
};

const Scene_NumberSlam: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({ frame, fps, from: 5, to: 1, config: { stiffness: 200, damping: 15 } });
  const opacity = interpolate(frame, [0, 10], [0, 1]);
  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background, justifyContent: "center", alignItems: "center" }}>
      <div style={{
        transform: `scale(${scale})`,
        opacity,
        color: tokens.colors.accent,
        fontFamily: tokens.typography.fontFamily,
        fontSize: '180px',
        fontWeight: tokens.typography.fontWeight.bold,
        textShadow: `0 0 25px ${tokens.colors.accent}`,
      }}>
        13,000,000
      </div>
    </AbsoluteFill>
  );
};

const Scene_Server: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background, overflow: 'hidden' }}>
      {[...Array(30)].map((_, i) => (
        <div key={i} style={{
          position: 'absolute',
          width: '2px',
          height: '100%',
          backgroundColor: tokens.colors.accent,
          opacity: 0.2,
          left: `${i * 3.33}%`,
          transform: `translateY(${Math.sin(frame * 0.05 + i * 0.5) * 50 - 50}%)`,
        }} />
      ))}
      <div style={{
        position: 'absolute',
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: 'black',
        opacity: 0.7
      }} />
    </AbsoluteFill>
  );
};

const Scene_Distillation: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background, justifyContent: "center", alignItems: "center" }}>
      {[...Array(3)].map((_, i) => {
        const progress = (frame + i * 20) % 60 / 60;
        const opacity = Math.sin(progress * Math.PI);
        return (
          <div key={i} style={{
            position: 'absolute',
            width: '50%',
            height: '40%',
            border: `2px solid ${tokens.colors.accent}`,
            borderRadius: '8px',
            backgroundColor: '#111',
            opacity,
            transform: `rotate(${i * 5 - 5}deg) translateX(${i * 40 - 40}px)`,
            padding: '10px',
            color: tokens.colors.text,
            fontFamily: tokens.typography.fontFamily,
            fontSize: '14px',
            overflow: 'hidden',
          }}>
            <p>&gt; PROMPT: Analyze sentiment...</p>
            <p style={{ color: tokens.colors.secondary }}>&gt; RESPONSE: The sentiment is positive...</p>
            <p>&gt; PROMPT: Explain quantum computing...</p>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Scene_ExtractionPlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({ frame: frame - 20, fps, from: 0.8, to: 1, config: { stiffness: 100 } });
  const opacity = interpolate(frame, [20, 35], [0, 1]);
  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background, justifyContent: "center", alignItems: "center" }}>
      <div style={{
        transform: `scale(${scale})`,
        opacity,
        color: tokens.colors.text,
        fontFamily: tokens.typography.fontFamily,
        fontSize: tokens.typography.fontSize.large,
        fontWeight: tokens.typography.fontWeight.bold,
        textAlign: 'center'
      }}>
        A FULL-SPEED <br />
        <span style={{ color: tokens.colors.accent, textShadow: `0 0 15px ${tokens.colors.accent}` }}>
          EXTRACTION PLAY
        </span>
      </div>
    </AbsoluteFill>
  );
};

const Scene_Treasure: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity1 = interpolate(frame, [0, 20], [0, 1]);
  const opacity2 = interpolate(frame, [60, 80], [0, 1]);
  const scale2 = spring({ frame: frame - 60, fps: 30, from: 0.9, to: 1 });

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background, justifyContent: "center", alignItems: "center", textAlign: 'center' }}>
      <p style={{
        opacity: opacity1,
        color: tokens.colors.secondary,
        fontFamily: tokens.typography.fontFamily,
        fontSize: '40px',
        marginBottom: '40px'
      }}>
        The real treasure isn't just code.
      </p>
      <p style={{
        opacity: opacity2,
        transform: `scale(${scale2})`,
        color: tokens.colors.text,
        fontFamily: tokens.typography.fontFamily,
        fontSize: '80px',
        fontWeight: 'bold',
        textShadow: `0 0 10px ${tokens.colors.darkAccent}`
      }}>
        It's <GlitchText text="intelligence on demand." style={{ display: 'inline-block' }} />
      </p>
    </AbsoluteFill>
  );
};

const Scene_Disclaimer: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background, justifyContent: "center", alignItems: "center" }}>
      {/* Captions handle the text */}
    </AbsoluteFill>
  );
};

const Scene_EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 30], [0, 1]);
  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background, justifyContent: "center", alignItems: "center", opacity }}>
      <p style={{
        color: tokens.colors.text,
        fontFamily: tokens.typography.fontFamily,
        fontSize: '50px',
        textAlign: 'center',
        lineHeight: 1.5
      }}>
        The AI war just got <br />
        <span style={{ color: tokens.colors.accent, fontWeight: 'bold' }}>way darker.</span>
      </p>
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
  const time = frame / fps;

  return (
    <AbsoluteFill style={{
      justifyContent: 'center',
      alignItems: 'center',
      padding: '0 10%',
    }}>
      <p style={{
        fontFamily: tokens.typography.fontFamily,
        fontSize: tokens.typography.fontSize.base,
        fontWeight: tokens.typography.fontWeight.bold,
        textAlign: 'center',
        lineHeight: 1.6,
        color: tokens.colors.text,
      }}>
        {transcript.map((word, i) => {
          const isActive = time >= word.start && time <= word.end;
          const scale = isActive ? 1.1 : 1;
          const color = isActive ? tokens.colors.accent : tokens.colors.text;
          const textShadow = isActive ? `0 0 10px ${tokens.colors.accent}` : 'none';

          return (
            <span key={i} style={{
              display: 'inline-block',
              transform: `scale(${scale})`,
              color,
              textShadow,
              transition: 'all 0.1s ease-in-out',
              margin: '0 5px',
            }}>
              {word.text}
            </span>
          );
        })}
      </p>
    </AbsoluteFill>
  );
};

// --- Scene Definitions ---
export const scenes = [
  { start: 0, duration: 4.5, component: Scene_Intro, showCaptions: true },
  { start: 4.5, duration: 2.5, component: Scene_Allegedly, showCaptions: true },
  { start: 7, duration: 9.5, component: Scene_UI, showCaptions: true },
  { start: 16.5, duration: 5.6, component: Scene_Counter, showCaptions: true },
  { start: 22.1, duration: 5.5, component: () => <AbsoluteFill style={{backgroundColor: tokens.colors.background}} />, showCaptions: true },
  { start: 27.6, duration: 5.2, component: Scene_NumberSlam, showCaptions: true },
  { start: 32.8, duration: 8, component: Scene_Server, showCaptions: true },
  { start: 40.8, duration: 7.5, component: Scene_Distillation, showCaptions: true },
  { start: 48.3, duration: 6, component: Scene_ExtractionPlay, showCaptions: true },
  { start: 54.3, duration: 6, component: Scene_Treasure, showCaptions: false },
  { start: 60.3, duration: 4.5, component: Scene_Disclaimer, showCaptions: true },
  { start: 64.8, duration: 5, component: Scene_EndCard, showCaptions: true },
];

// --- Main Video Component ---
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
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background }}>
      <Audio src={staticFile(audioFile)} />
      
      {scenes.map((scene, index) => (
        <Sequence key={index} from={scene.start * fps} durationInFrames={scene.duration * fps}>
          <scene.component />
          {scene.showCaptions && <Subtitles transcript={transcript} />}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};