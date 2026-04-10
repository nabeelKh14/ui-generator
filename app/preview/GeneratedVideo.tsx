"use client";
import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  staticFile,
  Img,
  delayRender,
  continueRender,
} from 'remotion';

// CRITICAL REQUIREMENT 3: DESIGN SYSTEM (BRAND MASTER V2)
const tokens: any = {
  colors: {
    background: '#080808',
    surface: '#0e0e0e',
    card: '#111111',
    redAccent: '#E3120B',
    blueAccent: '#0033FF',
    signalGreen: '#4DFF6E',
    signalRed: '#FF4D4D',
    textPrimary: '#FFFFFF',
    textSecondary: '#a1a1a1',
  },
  fonts: {
    family: 'Syne, sans-serif',
    familyMono: 'Syne Mono, monospace',
  },
};

const containerStyle: React.CSSProperties = {
  backgroundColor: tokens.colors.background,
  color: tokens.colors.textPrimary,
  fontFamily: tokens.fonts.family,
};

// --- Helper Components ---

const Word: React.FC<{
  text: string;
  start: number;
  duration: number;
  isLastWord: boolean;
}> = ({ text, start, duration, isLastWord }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [start, start + duration / 4], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const highlightProgress = interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateRight: 'clamp',
  });
  const color = highlightProgress > 0.5 ? tokens.colors.signalGreen : tokens.colors.textPrimary;

  return (
    <span style={{ opacity, color, transition: 'color 100ms linear', marginRight: '0.25em' }}>
      {text}
    </span>
  );
};

const groupWordsIntoPhrases = (words: any[], maxWordsPerPhrase: number = 8): any[] => {
  const phrases: any[] = [];
  let currentPhrase: any[] = [];
  let phraseStart = 0;

  words.forEach((word, i) => {
    if (word.type === 'word') {
      currentPhrase.push(word);
      if (currentPhrase.length >= maxWordsPerPhrase || i === words.length - 1 || word.text.endsWith('.') || word.text.endsWith(',')) {
        phrases.push({
          text: currentPhrase.map(w => w.text).join(' '),
          start: currentPhrase[0].start,
          end: currentPhrase[currentPhrase.length - 1].end,
        });
        currentPhrase = [];
      }
    } else if (word.type === 'cue') {
      if (currentPhrase.length > 0) {
        phrases.push({
          text: currentPhrase.map(w => w.text).join(' '),
          start: currentPhrase[0].start,
          end: currentPhrase[currentPhrase.length - 1].end,
        });
        currentPhrase = [];
      }
      phrases.push(word);
    }
  });
  return phrases;
};

const Subtitles: React.FC<{ transcript: any[] }> = ({ transcript }) => {
  const { fps } = useVideoConfig();
  
  const wordsOnly = transcript.filter(t => t.type === 'word');
  const phrases = groupWordsIntoPhrases(transcript);

  return (
    <AbsoluteFill style={{
      justifyContent: 'center',
      alignItems: 'center',
      padding: '0 5%',
    }}>
      <div style={{
        position: 'absolute',
        bottom: '15%',
        width: '90%',
        textAlign: 'center',
        fontSize: '3.5rem',
        fontWeight: 700,
        lineHeight: 1.2,
      }}>
        {phrases.map((phrase, idx) => {
          if (phrase.type === 'cue') {
            return (
              <Sequence
                key={`cue-${phrase.start}`}
                from={phrase.start * fps}
                durationInFrames={Math.max((phrase.end - phrase.start) * fps, fps)}
              >
                <span style={{ color: tokens.colors.signalGreen, fontSize: '2rem' }}>
                  {phrase.text}
                </span>
              </Sequence>
            );
          }
          
          const words = phrase.text.split(' ');
          const totalDuration = phrase.end - phrase.start;
          const durationPerWord = totalDuration / words.length;

          return (
            <Sequence
              key={phrase.start}
              from={phrase.start * fps}
              durationInFrames={totalDuration * fps}
            >
              <p style={{ margin: 0 }}>
                {words.map((word: string, i: number) => (
                  <Word
                    key={i}
                    text={word}
                    start={i * durationPerWord * fps}
                    duration={durationPerWord * fps}
                    isLastWord={i === words.length - 1}
                  />
                ))}
              </p>
            </Sequence>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// --- Scene Components ---

const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entryDuration = 1 * fps;

  const lineProgress = interpolate(frame, [0, entryDuration], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <svg width="80%" height="50%" viewBox="0 0 800 400">
        <path
          d="M0 200 L100 150 L200 250 L300 100 L400 300 L500 50 L600 200 L700 180 L800 220"
          stroke={tokens.colors.blueAccent}
          strokeWidth="4"
          fill="none"
          strokeDasharray={1500}
          strokeDashoffset={interpolate(lineProgress, [0, 1], [1500, 0])}
        />
      </svg>
    </AbsoluteFill>
  );
};

const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entryDuration = 0.8 * fps;

  const scale = interpolate(frame, [0, entryDuration], [0.8, 1], {
    extrapolateRight: 'clamp',
  });
  const opacity = interpolate(frame, [0, entryDuration * 0.5], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div
        style={{
          width: '90%',
          height: '90%',
          border: `2px solid ${tokens.colors.surface}`,
          borderRadius: '16px',
          backgroundColor: tokens.colors.card,
          transform: `scale(${scale})`,
          opacity,
        }}
      />
    </AbsoluteFill>
  );
};

const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const createStaggeredAnim = (startFrame: number, durationFrames = 18) => {
    const opacity = interpolate(frame, [startFrame, startFrame + durationFrames], [0, 1], { extrapolateRight: 'clamp' });
    const transform = `translateY(${interpolate(frame, [startFrame, startFrame + durationFrames], [20, 0], { extrapolateRight: 'clamp' })}px)`;
    return { opacity, transform };
  };

  const anim1 = createStaggeredAnim(0 * fps);
  const anim2 = createStaggeredAnim(1.5 * fps);
  const anim3 = createStaggeredAnim(3.5 * fps);
  const anim4 = createStaggeredAnim(5.5 * fps);

  const FeatureCard: React.FC<{ style: React.CSSProperties, label: string, children: React.ReactNode }> = ({ style, label, children }) => (
    <div style={{
      ...style,
      position: 'absolute',
      background: tokens.colors.surface,
      padding: '20px',
      borderRadius: '8px',
      border: `1px solid #222`,
    }}>
      <div style={{ fontFamily: tokens.fonts.familyMono, fontSize: '1rem', color: tokens.colors.textSecondary, marginBottom: '10px' }}>{label}</div>
      {children}
    </div>
  );

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ width: '85%', height: '85%', position: 'relative' }}>
        <FeatureCard style={{ ...anim1, top: '5%', left: '5%', width: '40%' }} label="LIVE MARKET DATA">
          <Img src={staticFile('candlestick-chart.svg')} style={{ width: '100%', filter: 'invert(1)' }} />
        </FeatureCard>
        <FeatureCard style={{ ...anim2, top: '5%', right: '5%', width: '40%' }} label="AUTOMATED STRATEGY">
          <Img src={staticFile('flow-chart.svg')} style={{ width: '100%', filter: 'invert(1)' }} />
        </FeatureCard>
        <FeatureCard style={{ ...anim3, bottom: '5%', left: '5%', width: '40%' }} label="REAL-TIME RISK MGMT">
          <Img src={staticFile('gauge.svg')} style={{ width: '100%', filter: 'invert(1)' }} />
        </FeatureCard>
        <FeatureCard style={{ ...anim4, bottom: '5%', right: '5%', width: '40%' }} label="CROSS-EXCHANGE">
          <Img src={staticFile('exchange-logos.svg')} style={{ width: '100%', filter: 'invert(1)' }} />
        </FeatureCard>
      </div>
    </AbsoluteFill>
  );
};

const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const createItemAnim = (startFrame: number) => {
    const opacity = interpolate(frame, [startFrame, startFrame + 15], [0, 1], { extrapolateRight: 'clamp' });
    const transform = `translateY(${interpolate(frame, [startFrame, startFrame + 15], [10, 0], { extrapolateRight: 'clamp' })}px)`;
    return { opacity, transform };
  };

  const anim1 = createItemAnim(0);
  const anim2 = createItemAnim(30);
  const anim3 = createItemAnim(60);

  const textStyle: React.CSSProperties = {
    fontSize: '5rem',
    fontWeight: 700,
    margin: '10px 0',
    textTransform: 'uppercase',
  };

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
      <div style={{ ...textStyle, ...anim1, color: tokens.colors.signalRed }}>NO CHAOS</div>
      <div style={{ ...textStyle, ...anim2, color: tokens.colors.signalRed }}>NO DELAY</div>
      <div style={{ ...textStyle, ...anim3, color: tokens.colors.signalRed }}>NO MISSED OPPORTUNITIES</div>
    </AbsoluteFill>
  );
};

const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const createItemAnim = (startFrame: number) => {
    const opacity = interpolate(frame, [startFrame, startFrame + 20], [0, 1], { extrapolateRight: 'clamp' });
    const scale = interpolate(frame, [startFrame, startFrame + 20], [0.95, 1], { extrapolateRight: 'clamp' });
    return { opacity, transform: `scale(${scale})` };
  };

  const anim1 = createItemAnim(0);
  const anim2 = createItemAnim(25);
  const anim3 = createItemAnim(50);
  const finalTaglineAnim = createItemAnim(120);

  const textStyle: React.CSSProperties = {
    fontSize: '6rem',
    fontWeight: 800,
    margin: '10px 0',
    textTransform: 'uppercase',
    letterSpacing: '-0.02em',
  };

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
      <Sequence from={0} durationInFrames={110}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
          <div style={{ ...textStyle, ...anim1, color: tokens.colors.textPrimary }}>TRADE SMARTER.</div>
          <div style={{ ...textStyle, ...anim2, color: tokens.colors.textPrimary }}>MOVE FASTER.</div>
          <div style={{ ...textStyle, ...anim3, color: tokens.colors.blueAccent }}>WIN LOUDER.</div>
        </AbsoluteFill>
      </Sequence>
      <Sequence from={110}>
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ ...finalTaglineAnim, fontSize: '4rem', fontWeight: 700 }}>
            Built for traders who don't wait.
          </div>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};

// CRITICAL REQUIREMENT 4: SCENE-BY-SCENE AUTONOMY
const scenes = [
  { start: 0, duration: 3.22, component: Scene1, props: {} },
  { start: 3.22, duration: 5.39, component: Scene2, props: {} },
  { start: 8.61, duration: 7.9, component: Scene3, props: {} },
  { start: 17.2, duration: 3.03, component: Scene4, props: {} },
  { start: 20.95, duration: 7.25, component: Scene5, props: {} },
];

export const GeneratedVideo: React.FC<{ audioFile: string; transcriptFile: string }> = ({ audioFile, transcriptFile }) => {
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
        console.error('Error fetching transcript:', err);
        continueRender(handle);
      });
  }, [transcriptFile, handle]);

  if (!transcript) {
    return null;
  }

  return (
    <AbsoluteFill style={containerStyle}>
      <Audio src={staticFile(audioFile)} />
      {scenes.map((scene) => (
        <Sequence
          key={scene.start}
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