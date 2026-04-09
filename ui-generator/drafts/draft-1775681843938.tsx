"use client";

import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
  delayRender,
  continueRender,
  Img,
  Easing
} from 'remotion';

// --- Design System Tokens (Brand Master V2) ---
const tokens: any = {
  colors: {
    background: '#080808',
    surface: '#0e0e0e',
    card: '#111111',
    redAccent: '#E3120B',
    blueAccent: '#0033FF',
    signalGreen: '#4DFF6E',
    signalRed: '#FF4D4D',
    textPrimary: '#FAFAFA',
    textSecondary: '#A1A1A1',
  },
  fonts: {
    display: "'Syne', sans-serif",
    mono: "'Syne Mono', monospace",
  },
};

// --- Transcript Type Definition ---
type TranscriptItem = {
  type: 'speech' | 'cue';
  text: string;
  start: number;
  end?: number;
};

// --- Helper Components ---

const Word: React.FC<{
  item: TranscriptItem;
  frame: number;
  fps: number;
}> = ({ item, frame, fps }) => {
  if (item.type !== 'speech' || !item.end) return null;

  const startFrame = item.start * fps;
  const endFrame = item.end * fps;

  const opacity = interpolate(
    frame,
    [startFrame - 5, startFrame, endFrame, endFrame + 5],
    [0.5, 1, 1, 0.5],
    { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' }
  );

  const progress = interpolate(
    frame,
    [startFrame, endFrame],
    [0, 100],
    { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' }
  );

  return (
    <span
      style={{
        display: 'inline-block',
        opacity,
        background: `linear-gradient(to right, ${tokens.colors.textPrimary} ${progress}%, ${tokens.colors.textSecondary} ${progress}%)`,
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        transition: 'opacity 0.1s ease-out',
      }}
    >
      {item.text.replace(/HOST: /g, '')}&nbsp;
    </span>
  );
};

const Subtitles: React.FC<{ transcript: TranscriptItem[] }> = ({ transcript }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{
      justifyContent: 'flex-end',
      alignItems: 'center',
      padding: '0 5% 10%',
    }}>
      <p style={{
        fontFamily: tokens.fonts.display,
        fontSize: '52px',
        fontWeight: 700,
        lineHeight: 1.3,
        letterSpacing: '-0.02em',
        textAlign: 'center',
        color: tokens.colors.textSecondary,
        maxWidth: '900px',
      }}>
        {transcript.map((item, i) => (
          <Word key={i} item={item} frame={frame} fps={fps} />
        ))}
      </p>
    </AbsoluteFill>
  );
};

// --- Scene Components ---

const Scene1_Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const textStyle: React.CSSProperties = {
    fontFamily: tokens.fonts.display,
    fontSize: '120px',
    fontWeight: 800,
    color: tokens.colors.textPrimary,
    textAlign: 'center',
    position: 'absolute',
    width: '100%',
    top: '50%',
    transform: 'translateY(-50%)',
  };

  const opacity1 = interpolate(frame, [0, 10, 28, 38], [0, 1, 1, 0], { easing: Easing.out(Easing.ease) });
  const scale1 = interpolate(frame, [0, 28], [0.95, 1], { easing: Easing.out(Easing.ease) });

  const opacity2 = interpolate(frame, [33, 43, 58, 68], [0, 1, 1, 0], { easing: Easing.out(Easing.ease) });
  const scale2 = interpolate(frame, [33, 58], [0.95, 1], { easing: Easing.out(Easing.ease) });

  const opacity3 = interpolate(frame, [50, 60, 80, 90], [0, 1, 1, 0], { easing: Easing.out(Easing.ease) });
  const scale3 = interpolate(frame, [50, 80], [0.95, 1], { easing: Easing.out(Easing.ease) });

  return (
    <AbsoluteFill>
      <div style={{ ...textStyle, opacity: opacity1, transform: `translateY(-50%) scale(${scale1})` }}>OpenAI.</div>
      <div style={{ ...textStyle, opacity: opacity2, transform: `translateY(-50%) scale(${scale2})` }}>Google.</div>
      <div style={{ ...textStyle, opacity: opacity3, transform: `translateY(-50%) scale(${scale3})` }}>Anthropic.</div>
    </AbsoluteFill>
  );
};

const Scene2_Cartel: React.FC = () => {
    const frame = useCurrentFrame();
    const cartelFrameStart = (18.34 - 7.87) * 30; // Frame where "cartel" is spoken
    const cartelFrameEnd = cartelFrameStart + 30;

    const scale = interpolate(frame, [cartelFrameStart, cartelFrameStart + 8, cartelFrameEnd], [1, 1.5, 1], {
        easing: Easing.elastic(1),
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp'
    });
    const colorProgress = interpolate(frame, [cartelFrameStart, cartelFrameStart + 8], [0, 1], { extrapolateRight: 'clamp' });
    const color = colorProgress > 0.5 ? tokens.colors.signalRed : tokens.colors.textPrimary;

    return (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
            <p style={{
                fontFamily: tokens.fonts.display,
                fontSize: '150px',
                fontWeight: 800,
                color: tokens.colors.textPrimary,
                textAlign: 'center',
            }}>
                But critics hear a different word:
                <br />
                <span style={{ transform: `scale(${scale})`, color, display: 'inline-block', transition: 'color 0.1s' }}>
                    cartel.
                </span>
            </p>
        </AbsoluteFill>
    );
};

const Scene3_FastCuts: React.FC = () => {
    const frame = useCurrentFrame();

    const serverOpacity = interpolate(frame, [0, 15, 60, 75], [0, 1, 1, 0]);
    const diagramOpacity = interpolate(frame, [70, 85, 135, 150], [0, 1, 1, 0]);
    const chipOpacity = interpolate(frame, [145, 160, 210, 225], [0, 1, 1, 0]);

    const commonStyle: React.CSSProperties = {
        position: 'absolute',
        width: '100%',
        height: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
    };

    return (
        <AbsoluteFill>
            {/* Server Room */}
            <div style={{ ...commonStyle, opacity: serverOpacity }}>
                <svg width="400" height="400" viewBox="0 0 24 24" fill="none" stroke={tokens.colors.blueAccent} strokeWidth="0.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="3" y1="9" x2="21" y2="9"></line>
                    <line x1="3" y1="15" x2="21" y2="15"></line>
                    <line x1="9" y1="3" x2="9" y2="21"></line>
                    <line x1="15" y1="3" x2="15" y2="21"></line>
                </svg>
            </div>
            {/* Model Diagram */}
            <div style={{ ...commonStyle, opacity: diagramOpacity }}>
                <svg width="400" height="400" viewBox="0 0 24 24" fill="none" stroke={tokens.colors.signalGreen} strokeWidth="0.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="5" r="2"></circle>
                    <circle cx="5" cy="12" r="2"></circle>
                    <circle cx="19" cy="12" r="2"></circle>
                    <circle cx="12" cy="19" r="2"></circle>
                    <line x1="12" y1="7" x2="12" y2="17"></line>
                    <line x1="7" y1="12" x2="17" y2="12"></line>
                </svg>
            </div>
            {/* Chip Graphic */}
            <div style={{ ...commonStyle, opacity: chipOpacity }}>
                <svg width="400" height="400" viewBox="0 0 24 24" fill="none" stroke={tokens.colors.redAccent} strokeWidth="0.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="4" y="4" width="16" height="16" rx="2"></rect>
                    <rect x="9" y="9" width="6" height="6"></rect>
                    <line x1="9" y1="1" x2="9" y2="4"></line>
                    <line x1="15" y1="1" x2="15" y2="4"></line>
                    <line x1="9" y1="20" x2="9" y2="23"></line>
                    <line x1="15" y1="20" x2="15" y2="23"></line>
                    <line x1="20" y1="9" x2="23" y2="9"></line>
                    <line x1="20" y1="14" x2="23" y2="14"></line>
                    <line x1="1" y1="9" x2="4" y2="9"></line>
                    <line x1="1" y1="14" x2="4" y2="14"></line>
                </svg>
            </div>
        </AbsoluteFill>
    );
};

const Scene4_SplitScreen: React.FC = () => {
    const frame = useCurrentFrame();
    const { durationInFrames } = useVideoConfig();

    const slideIn = interpolate(frame, [0, 30], [-100, 0], {
        easing: Easing.out(Easing.cubic),
        extrapolateRight: 'clamp'
    });

    const panelStyle: React.CSSProperties = {
        position: 'absolute',
        top: 0,
        width: '50%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '40px',
    };

    const labelStyle: React.CSSProperties = {
        fontFamily: tokens.fonts.mono,
        fontSize: '24px',
        color: tokens.colors.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
        marginBottom: '20px',
    };

    return (
        <AbsoluteFill>
            {/* Left Panel: Centralized */}
            <div style={{ ...panelStyle, left: 0, transform: `translateX(${slideIn}%)`, borderRight: `1px solid ${tokens.colors.surface}` }}>
                <div style={labelStyle}>Centralized / Controlled</div>
                <svg width="300" height="200" viewBox="0 0 30 20">
                    {Array.from({ length: 6 }).map((_, i) =>
                        Array.from({ length: 4 }).map((_, j) => {
                            const delay = (i * 4 + j) * 2;
                            const opacity = interpolate(frame, [15 + delay, 30 + delay], [0, 1], { extrapolateRight: 'clamp' });
                            return <rect key={`${i}-${j}`} x={i * 5} y={j * 5} width="4" height="4" fill={tokens.colors.blueAccent} style={{ opacity }} />;
                        })
                    )}
                </svg>
            </div>
            {/* Right Panel: Open Source */}
            <div style={{ ...panelStyle, right: 0, transform: `translateX(${-slideIn}%)` }}>
                <div style={labelStyle}>Open / Permissionless</div>
                <svg width="300" height="200" viewBox="0 0 30 20">
                    {Array.from({ length: 10 }).map((_, i) => {
                        const delay = i * 3;
                        const opacity = interpolate(frame, [20 + delay, 35 + delay], [0, 1], { extrapolateRight: 'clamp' });
                        const x1 = Math.random() * 30;
                        const y1 = Math.random() * 20;
                        const x2 = Math.random() * 30;
                        const y2 = Math.random() * 20;
                        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={tokens.colors.signalGreen} strokeWidth="0.2" style={{ opacity }} />;
                    })}
                </svg>
            </div>
        </AbsoluteFill>
    );
};

const Scene5_Outro: React.FC = () => {
    const frame = useCurrentFrame();
    const opacity = interpolate(frame, [0, 30], [0, 1]);
    const yPos = interpolate(frame, [0, 30], [20, 0], { easing: Easing.out(Easing.ease) });

    return (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity, transform: `translateY(${yPos}px)` }}>
            <p style={{
                fontFamily: tokens.fonts.display,
                fontSize: '90px',
                fontWeight: 700,
                color: tokens.colors.textPrimary,
                textAlign: 'center',
                maxWidth: '1200px',
                lineHeight: 1.2,
            }}>
                Who gets to decide what comes next?
            </p>
        </AbsoluteFill>
    );
};


// --- Scene Configuration ---
const scenes = [
  { start: 0, duration: 5.76, component: Scene1_Intro, props: {} },
  { start: 7.87, duration: 11.0, component: Scene2_Cartel, props: {} },
  { start: 18.81, duration: 16.19, component: Scene3_FastCuts, props: {} },
  { start: 35, duration: 7.63, component: Scene4_SplitScreen, props: {} },
  { start: 42.63, duration: 10.62, component: Scene5_Outro, props: {} },
];

// --- Main Video Component ---
export const GeneratedVideo: React.FC<{ audioFile: string; transcriptFile: string }> = ({ audioFile, transcriptFile }) => {
  const { fps } = useVideoConfig();
  const [transcript, setTranscript] = useState<TranscriptItem[] | null>(null);
  const [handle] = useState(() => delayRender());

  useEffect(() => {
    fetch(transcriptFile)
      .then((res) => res.json())
      .then((data) => {
        setTranscript(data);
        continueRender(handle);
      })
      .catch((err) => {
        console.error('Error fetching transcript:', err);
        // Render with empty transcript on error
        setTranscript([]);
        continueRender(handle);
      });
  }, [transcriptFile, handle]);

  if (!transcript) {
    return null; // Render nothing until transcript is loaded
  }

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background }}>
      <Audio src={staticFile(audioFile)} />
      
      {scenes.map((scene, index) => (
        <Sequence
          key={index}
          from={Math.round(scene.start * fps)}
          durationInFrames={Math.round(scene.duration * fps)}
        >
          <scene.component {...scene.props} />
        </Sequence>
      ))}

      <Subtitles transcript={transcript} />
    </AbsoluteFill>
  );
};