"use client";

import React, { useEffect, useState, useMemo } from 'react';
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
} from 'remotion';

// --- Type Definitions ---
type TranscriptWord = {
  text: string;
  start: number;
  end: number;
};

type TranscriptEntry = {
  type: 'speech' | 'cue';
  text: string;
  start: number;
  end?: number;
};

type Scene = {
  start: number;
  duration: number;
  component: React.FC<any>;
  props?: Record<string, any>;
};

// --- Design System Tokens (Brand Master V2) ---
const tokens: any = {
  colors: {
    background: '#080808',
    surface: '#0e0e0e',
    card: '#111111',
    textPrimary: '#F0F0F0',
    textSecondary: '#A0A0A0',
    accentRed: '#E3120B',
    accentBlue: '#0033FF',
    signalGreen: '#4DFF6E',
    signalRed: '#FF4D4D',
    border: 'rgba(255, 255, 255, 0.1)',
  },
  fonts: {
    display: "'Syne', sans-serif",
    mono: "'Syne Mono', monospace",
  },
};

// --- Helper Components ---

const StaggeredText: React.FC<{ text: string; from: number; staggerMs?: number }> = ({ text, from, staggerMs = 80 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const staggerFrames = (staggerMs / 1000) * fps;

  return (
    <h1 style={{ fontFamily: tokens.fonts.display, fontSize: '7rem', fontWeight: 700, color: tokens.colors.textPrimary, letterSpacing: '-0.05em', textAlign: 'center' }}>
      {text.split('').map((char, i) => (
        <span
          key={i}
          style={{
            display: 'inline-block',
            opacity: interpolate(frame, [from + i * staggerFrames, from + i * staggerFrames + 15], [0, 1], { extrapolateRight: 'clamp' }),
            transform: `translateY(${interpolate(frame, [from + i * staggerFrames, from + i * staggerFrames + 15], [20, 0], { extrapolateRight: 'clamp' })}px)`,
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </h1>
  );
};

const BarGraph: React.FC<{ from: number; color: string; heightPercent: number; label: string }> = ({ from, color, heightPercent, label }) => {
    const frame = useCurrentFrame();
    const scaleY = interpolate(frame, [from, from + 30], [0, 1], { extrapolateRight: 'clamp' });

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', height: '100%' }}>
            <div style={{ flexGrow: 1, display: 'flex', alignItems: 'flex-end' }}>
                <div style={{ width: '60px', backgroundColor: color, transformOrigin: 'bottom', transform: `scaleY(${scaleY})`, height: `${heightPercent}%` }} />
            </div>
            <p style={{ fontFamily: tokens.fonts.mono, color: tokens.colors.textSecondary, fontSize: '1.2rem', textTransform: 'uppercase' }}>{label}</p>
        </div>
    );
};


// --- Scene Components ---

const Scene1_IntroLogos: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = (f: number) => interpolate(frame, [f, f + 15], [0, 1]);
  const fadeOut = (f: number) => interpolate(frame, [f, f + 15], [1, 0]);

  const opacity1 = fadeIn(0 * fps) * fadeOut(0.8 * fps);
  const opacity2 = fadeIn(1 * fps) * fadeOut(1.8 * fps);
  const opacity3 = fadeIn(1.9 * fps) * fadeOut(2.8 * fps);

  const textStyle: React.CSSProperties = {
    fontFamily: tokens.fonts.display,
    fontSize: '8rem',
    fontWeight: 800,
    color: tokens.colors.textPrimary,
    letterSpacing: '-0.05em',
    textAlign: 'center',
    position: 'absolute',
    width: '100%',
    top: '50%',
    transform: 'translateY(-50%)',
  };

  return (
    <AbsoluteFill>
      <div style={{ ...textStyle, opacity: opacity1 }}>OpenAI.</div>
      <div style={{ ...textStyle, opacity: opacity2 }}>Google.</div>
      <div style={{ ...textStyle, opacity: opacity3 }}>Anthropic.</div>
    </AbsoluteFill>
  );
};

const Scene2_Graphs: React.FC = () => {
    const { fps } = useVideoConfig();
    const startFrame = 6.34 * fps;

    return (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '4rem', width: '80%', height: '50%' }}>
                <BarGraph from={startFrame} color={tokens.colors.accentBlue} heightPercent={75} label="Model Security" />
                <BarGraph from={startFrame + 6} color={tokens.colors.accentRed} heightPercent={50} label="Public Access" />
                <BarGraph from={startFrame + 12} color={tokens.colors.signalGreen} heightPercent={90} label="Compute Control" />
            </div>
        </AbsoluteFill>
    );
};

const Scene3_Montage: React.FC = () => {
    const { fps } = useVideoConfig();
    const frame = useCurrentFrame();
    
    const imageStyle: React.CSSProperties = {
        position: 'absolute',
        width: '100%',
        height: '100%',
        objectFit: 'cover',
    };

    const seq1Start = 17.84 * fps;
    const seq2Start = 19.5 * fps;
    const seq3Start = 21 * fps;

    const op1 = interpolate(frame, [seq1Start, seq1Start + 10], [0, 1]) * interpolate(frame, [seq2Start - 5, seq2Start], [1, 0]);
    const op2 = interpolate(frame, [seq2Start, seq2Start + 10], [0, 1]) * interpolate(frame, [seq3Start - 5, seq3Start], [1, 0]);
    const op3 = interpolate(frame, [seq3Start, seq3Start + 10], [0, 1]);

    return (
        <AbsoluteFill>
            <Img src="https://picsum.photos/seed/serverroom/1920/1080" style={{ ...imageStyle, opacity: op1 }} />
            <Img src="https://picsum.photos/seed/diagramai/1920/1080" style={{ ...imageStyle, opacity: op2 }} />
            <Img src="https://picsum.photos/seed/chipgpu/1920/1080" style={{ ...imageStyle, opacity: op3 }} />
        </AbsoluteFill>
    );
};

const Scene4_SplitScreen: React.FC = () => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const startFrame = 35.11 * fps;

    const slideIn = interpolate(frame, [startFrame, startFrame + 30], [-50, 0], { extrapolateRight: 'clamp' });

    const commonPanelStyle: React.CSSProperties = {
        position: 'absolute',
        width: '50%',
        height: '100%',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
        padding: '4rem',
    };

    const labelStyle: React.CSSProperties = {
        fontFamily: tokens.fonts.mono,
        fontSize: '1.5rem',
        color: tokens.colors.textPrimary,
        border: `1px solid ${tokens.colors.border}`,
        padding: '0.5rem 1rem',
        backgroundColor: 'rgba(0,0,0,0.5)',
        backdropFilter: 'blur(10px)',
        width: 'fit-content',
    };

    return (
        <AbsoluteFill>
            <div style={{ ...commonPanelStyle, left: 0, transform: `translateX(${slideIn}%)` }}>
                <Img src="https://picsum.photos/seed/securedata/960/1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1)' }} />
                <div style={{...labelStyle, backgroundColor: 'rgba(0, 51, 255, 0.2)'}}>CENTRALIZED / CONTROLLED</div>
            </div>
            <div style={{ ...commonPanelStyle, right: 0, transform: `translateX(${-slideIn}%)` }}>
                <Img src="https://picsum.photos/seed/opensource/960/1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{...labelStyle, backgroundColor: 'rgba(227, 18, 11, 0.2)'}}>OPEN / PERMISSIONLESS</div>
            </div>
        </AbsoluteFill>
    );
};

const Scene5_Outro: React.FC = () => {
    const { fps } = useVideoConfig();
    return (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
            <StaggeredText text="Who decides?" from={49 * fps} />
        </AbsoluteFill>
    );
};


// --- Captions Component ---

const Captions: React.FC<{ transcript: TranscriptEntry[] }> = ({ transcript }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const speechEntries = useMemo(() => transcript.filter(t => t.type === 'speech'), [transcript]);

  const words: TranscriptWord[] = useMemo(() => {
    return speechEntries.flatMap((entry) => {
      const { text, start, end } = entry;
      if (end === undefined) return [];
      const wordsInEntry = text.split(' ');
      const duration = end - start;
      const durationPerWord = duration / wordsInEntry.length;
      return wordsInEntry.map((word, i) => ({
        text: word,
        start: start + i * durationPerWord,
        end: start + (i + 1) * durationPerWord,
      }));
    });
  }, [speechEntries]);

  return (
    <div style={{
      position: 'absolute',
      bottom: '10%',
      width: '100%',
      padding: '0 10%',
      textAlign: 'center',
      lineHeight: 1.2,
    }}>
      <p style={{
        fontFamily: tokens.fonts.display,
        fontSize: '4rem',
        fontWeight: 600,
        letterSpacing: '-0.02em',
        color: tokens.colors.textPrimary,
      }}>
        {words.map((word, i) => {
          const wordStartFrame = word.start * fps;
          const wordEndFrame = word.end * fps;
          const color = interpolate(
            frame,
            [wordStartFrame, wordEndFrame],
            [0, 1],
            { extrapolateRight: 'clamp' }
          ) > 0.5 ? tokens.colors.textPrimary : tokens.colors.textSecondary;

          return (
            <span key={i} style={{ color, transition: 'color 0.1s linear' }}>
              {word.text}{' '}
            </span>
          );
        })}
      </p>
    </div>
  );
};


// --- Main Video Component ---

const scenes: Scene[] = [
    { start: 0, duration: 6.34, component: Scene1_IntroLogos },
    { start: 6.34, duration: 11.5, component: Scene2_Graphs },
    { start: 17.84, duration: 17.27, component: Scene3_Montage },
    { start: 35.11, duration: 7.5, component: Scene4_SplitScreen },
    { start: 42.61, duration: 11.1, component: Scene5_Outro },
];

export const GeneratedVideo: React.FC<{ audioFile: string; transcriptFile: string }> = ({ audioFile, transcriptFile }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const [transcript, setTranscript] = useState<TranscriptEntry[] | null>(null);
  const [handle] = useState(() => delayRender());

  useEffect(() => {
    fetch(transcriptFile)
      .then((res) => res.json())
      .then((data) => {
        setTranscript(data);
        continueRender(handle);
      })
      .catch((err) => {
        console.error('Failed to load transcript:', err);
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
          <scene.component {...scene.props} />
        </Sequence>
      ))}

      <Captions transcript={transcript} />
    </AbsoluteFill>
  );
};