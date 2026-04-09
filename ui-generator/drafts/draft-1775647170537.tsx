"use client";
import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  Easing,
  staticFile,
  delayRender,
  continueRender,
} from 'remotion';

// --- Design System Primitives ---

const ds = {
  colors: {
    dark: {
      background: '#080808',
      surface: '#0e0e0e',
      card: '#111111',
      accentRed: '#E3120B',
      accentBlue: '#0033FF',
      dataGreen: '#4DFF6E',
      dataRed: '#FF4D4D',
      textPrimary: '#F0EDE6',
      textSecondary: '#555555',
      textMuted: '#333333',
      border: 'rgba(255, 255, 255, 0.07)',
    },
  },
  fonts: {
    display: 'Syne, sans-serif',
    headline: 'Syne, sans-serif',
    body: 'Syne, sans-serif',
    mono: 'Syne Mono, monospace',
  },
  fontWeight: {
    extrabold: 800,
    bold: 700,
    regular: 400,
  },
  motion: {
    easing: Easing.out(Easing.ease),
    stagger: 4, // in frames
  },
};

// --- Helper Components ---

const StaggeredWordReveal: React.FC<{ text: string; startFrame: number; styles: React.CSSProperties }> = ({ text, startFrame, styles }) => {
  const frame = useCurrentFrame();
  const words = text.split(' ');

  return (
    <h1 style={styles}>
      {words.map((word, i) => {
        const delay = i * ds.motion.stagger;
        const opacity = interpolate(frame, [startFrame + delay, startFrame + delay + 15], [0, 1], {
          extrapolateRight: 'clamp',
          easing: ds.motion.easing,
        });
        const transform = `translateY(${interpolate(frame, [startFrame + delay, startFrame + delay + 15], [20, 0], {
          extrapolateRight: 'clamp',
          easing: ds.motion.easing,
        })}px)`;

        return (
          <span key={word + i} style={{ display: 'inline-block', opacity, transform, marginRight: '0.25em' }}>
            {word}
          </span>
        );
      })}
    </h1>
  );
};

// --- Scene Components ---

const Scene1_Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const chartData = [60, 65, 55, 70, 85, 80, 95, 110, 100, 120, 140, 130, 155, 170, 160];
  const padding = 100;
  const chartWidth = width - padding * 2;
  const chartHeight = height / 3;
  const points = chartData.map((y, i) => {
    const xPos = (i / (chartData.length - 1)) * chartWidth + padding;
    const yPos = height / 2 + chartHeight / 2 - (y / 200) * chartHeight;
    return `${xPos},${yPos}`;
  }).join(' ');

  const polylineLength = 1500; // Estimated length, fine for this animation
  const strokeDashoffset = interpolate(frame, [10, 60], [polylineLength, 0], {
    extrapolateRight: 'clamp',
    easing: ds.motion.easing,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: ds.colors.dark.background }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', top: 0, left: 0 }}>
        <polyline
          points={points}
          fill="none"
          stroke={ds.colors.dark.dataGreen}
          strokeWidth="3"
          strokeDasharray={polylineLength}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <StaggeredWordReveal
        text="THE FUTURE OF CRYPTO TRADING IS HERE."
        startFrame={15}
        styles={{
          fontFamily: ds.fonts.display,
          fontWeight: ds.fontWeight.extrabold,
          fontSize: '72px',
          color: ds.colors.dark.textPrimary,
          textAlign: 'center',
          position: 'absolute',
          top: '65%',
          width: '100%',
          padding: '0 100px',
          letterSpacing: '-1px',
          lineHeight: 1.1,
        }}
      />
    </AbsoluteFill>
  );
};

const Scene2_UIMontage: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const containerOpacity = interpolate(frame, [0, 20], [0, 1]);
  const containerTransform = `translateY(${interpolate(frame, [0, 20], [30, 0], { easing: ds.motion.easing })}px)`;

  const cardStyle: React.CSSProperties = {
    backgroundColor: ds.colors.dark.card,
    border: `1px solid ${ds.colors.dark.border}`,
    borderRadius: 12,
    padding: 30,
    position: 'absolute',
  };

  // Card 1: PNL
  const pnlProgress = interpolate(frame, [10, 40], [0, 1], { extrapolateRight: 'clamp', easing: ds.motion.easing });
  const pnlValue = interpolate(pnlProgress, [0, 1], [0, 4271.53]);

  // Card 2: Donut Chart
  const donutProgress = interpolate(frame, [20, 60], [0, 1], { extrapolateRight: 'clamp', easing: ds.motion.easing });
  const circumference = 2 * Math.PI * 50;
  const strokeDashoffset = circumference * (1 - donutProgress * 0.75); // 75% filled

  // Card 3: Bar Chart
  const bars = [0.4, 0.8, 0.6, 0.9, 0.7];

  return (
    <AbsoluteFill style={{ backgroundColor: ds.colors.dark.background, opacity: containerOpacity, transform: containerTransform }}>
      <div style={{ ...cardStyle, top: 150, left: 150, width: 400, height: 200 }}>
        <p style={{ fontFamily: ds.fonts.mono, color: ds.colors.dark.textSecondary, margin: 0, fontSize: 18 }}>LIVE PNL (24H)</p>
        <p style={{ fontFamily: ds.fonts.display, fontWeight: ds.fontWeight.bold, color: ds.colors.dark.dataGreen, margin: '10px 0 0 0', fontSize: 64, letterSpacing: -2 }}>
          +${pnlValue.toFixed(2)}
        </p>
      </div>

      <div style={{ ...cardStyle, top: 150, right: 150, width: 300, height: 200 }}>
        <p style={{ fontFamily: ds.fonts.mono, color: ds.colors.dark.textSecondary, margin: 0, fontSize: 18 }}>RISK METRIC</p>
        <svg width="120" height="120" viewBox="0 0 120 120" style={{ position: 'absolute', top: 70, left: 30 }}>
          <circle cx="60" cy="60" r="50" stroke={ds.colors.dark.border} strokeWidth="10" fill="none" />
          <circle
            cx="60"
            cy="60"
            r="50"
            stroke={ds.colors.dark.accentBlue}
            strokeWidth="10"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform="rotate(-90 60 60)"
          />
        </svg>
        <p style={{ fontFamily: ds.fonts.display, fontWeight: ds.fontWeight.bold, color: ds.colors.dark.textPrimary, position: 'absolute', top: 100, left: 180, fontSize: 48 }}>
          {(donutProgress * 75).toFixed(0)}%
        </p>
      </div>

      <div style={{ ...cardStyle, bottom: 150, left: 150, width: 750, height: 300 }}>
        <p style={{ fontFamily: ds.fonts.mono, color: ds.colors.dark.textSecondary, margin: 0, fontSize: 18 }}>MARKET VOLATILITY</p>
        <div style={{ display: 'flex', alignItems: 'flex-end', height: 200, marginTop: 20, gap: 15 }}>
          {bars.map((bar, i) => {
            const barProgress = interpolate(frame, [30 + i * ds.motion.stagger, 50 + i * ds.motion.stagger], [0, 1], { extrapolateRight: 'clamp', easing: ds.motion.easing });
            return (
              <div key={i} style={{ flex: 1, backgroundColor: ds.colors.dark.textSecondary, transform: `scaleY(${barProgress * bar})`, transformOrigin: 'bottom' }} />
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene3_DashboardFeatures: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const createAnims = (startSecond: number) => {
    const startFrame = startSecond * fps;
    const opacity = interpolate(frame, [startFrame, startFrame + 15], [0, 1], { easing: ds.motion.easing, extrapolateRight: 'clamp' });
    const transform = `translateY(${interpolate(frame, [startFrame, startFrame + 15], [10, 0], { easing: ds.motion.easing, extrapolateRight: 'clamp' })}px)`;
    return { opacity, transform };
  };

  const anim1 = createAnims(1.0); // "Track the market live"
  const anim2 = createAnims(2.2); // "automate your strategy"
  const anim3 = createAnims(3.5); // "manage risk"
  const anim4 = createAnims(5.0); // "trade across exchanges"

  const cardStyle: React.CSSProperties = {
    backgroundColor: ds.colors.dark.surface,
    border: `1px solid ${ds.colors.dark.border}`,
    borderRadius: 16,
    position: 'absolute',
    overflow: 'hidden',
  };

  const eyebrowStyle: React.CSSProperties = {
    fontFamily: ds.fonts.mono,
    color: ds.colors.dark.textSecondary,
    fontSize: 16,
    padding: '20px 25px',
    borderBottom: `1px solid ${ds.colors.dark.border}`,
    display: 'block',
  };

  return (
    <AbsoluteFill style={{ backgroundColor: ds.colors.dark.background, padding: 100 }}>
      <div style={{ ...cardStyle, top: 100, left: 100, width: 'calc(50% - 110px)', height: 'calc(50% - 110px)', ...anim1 }}>
        <span style={eyebrowStyle}>01 LIVE CHARTS</span>
        <p style={{ color: ds.colors.dark.textPrimary, fontSize: 32, padding: 25, margin: 0, fontFamily: ds.fonts.body }}>Real-time data feeds.</p>
      </div>
      <div style={{ ...cardStyle, top: 100, right: 100, width: 'calc(50% - 110px)', height: 'calc(50% - 110px)', ...anim2 }}>
        <span style={eyebrowStyle}>02 AUTOMATION</span>
        <p style={{ color: ds.colors.dark.textPrimary, fontSize: 32, padding: 25, margin: 0, fontFamily: ds.fonts.body }}>Execute strategies 24/7.</p>
      </div>
      <div style={{ ...cardStyle, bottom: 100, left: 100, width: 'calc(50% - 110px)', height: 'calc(50% - 110px)', ...anim3 }}>
        <span style={eyebrowStyle}>03 RISK CONTROL</span>
        <p style={{ color: ds.colors.dark.textPrimary, fontSize: 32, padding: 25, margin: 0, fontFamily: ds.fonts.body }}>Set stop-loss and take-profit.</p>
      </div>
      <div style={{ ...cardStyle, bottom: 100, right: 100, width: 'calc(50% - 110px)', height: 'calc(50% - 110px)', ...anim4 }}>
        <span style={eyebrowStyle}>04 MULTI-EXCHANGE</span>
        <p style={{ color: ds.colors.dark.textPrimary, fontSize: 32, padding: 25, margin: 0, fontFamily: ds.fonts.body }}>Unified portfolio view.</p>
      </div>
    </AbsoluteFill>
  );
};

const Scene4_ValueProp: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const profitFlashProgress = interpolate(frame, [0, 30], [0, 1], { easing: ds.motion.easing, extrapolateRight: 'clamp' });
  const profitValue = interpolate(profitFlashProgress, [0, 1], [0, 1240812.50]);

  const createTextAnim = (startSecond: number) => {
    const startFrame = startSecond * fps;
    const opacity = interpolate(frame, [startFrame, startFrame + 15], [0, 1], { easing: ds.motion.easing, extrapolateRight: 'clamp' });
    const transform = `translateY(${interpolate(frame, [startFrame, startFrame + 15], [20, 0], { easing: ds.motion.easing, extrapolateRight: 'clamp' })}px)`;
    return { opacity, transform };
  };

  const anim1 = createTextAnim(0.3); // "No chaos"
  const anim2 = createTextAnim(1.3); // "No delay"
  const anim3 = createTextAnim(2.3); // "No missed opportunities"

  return (
    <AbsoluteFill style={{ backgroundColor: ds.colors.dark.background, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 40 }}>
      <div style={{ opacity: profitFlashProgress, transform: `scale(${interpolate(profitFlashProgress, [0, 1], [0.9, 1])})` }}>
        <p style={{ fontFamily: ds.fonts.mono, color: ds.colors.dark.textSecondary, fontSize: 24, textAlign: 'center', margin: 0 }}>TOTAL PROFIT</p>
        <p style={{ fontFamily: ds.fonts.display, fontWeight: ds.fontWeight.extrabold, color: ds.colors.dark.dataGreen, fontSize: 120, textAlign: 'center', margin: 0, letterSpacing: -5 }}>
          +${profitValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
      </div>
      <div style={{ marginTop: 60, fontSize: 48, fontFamily: ds.fonts.headline, fontWeight: ds.fontWeight.bold, color: ds.colors.dark.textPrimary }}>
        <p style={{ margin: 0, ...anim1 }}><span style={{ color: ds.colors.dark.accentRed }}>No</span> chaos.</p>
        <p style={{ margin: 0, ...anim2 }}><span style={{ color: ds.colors.dark.accentRed }}>No</span> delay.</p>
        <p style={{ margin: 0, ...anim3 }}><span style={{ color: ds.colors.dark.accentRed }}>No</span> missed opportunities.</p>
      </div>
    </AbsoluteFill>
  );
};

const Scene5_LogoReveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoProgress = interpolate(frame, [0, 45], [0, 1], { easing: ds.motion.easing, extrapolateRight: 'clamp' });
  const lineLength = 200;
  const strokeDashoffset = interpolate(logoProgress, [0, 1], [lineLength, 0]);

  const createTextAnim = (startSecond: number) => {
    const startFrame = startSecond * fps;
    const opacity = interpolate(frame, [startFrame, startFrame + 20], [0, 1], { easing: ds.motion.easing, extrapolateRight: 'clamp' });
    const transform = `translateY(${interpolate(frame, [startFrame, startFrame + 20], [15, 0], { easing: ds.motion.easing, extrapolateRight: 'clamp' })}px)`;
    return { opacity, transform };
  };

  const nameAnim = createTextAnim(0.5);
  const taglineAnim1 = createTextAnim(1.5);
  const taglineAnim2 = createTextAnim(1.8);
  const taglineAnim3 = createTextAnim(2.1);

  return (
    <AbsoluteFill style={{ backgroundColor: ds.colors.dark.background, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
      <svg width="100" height="100" viewBox="0 0 100 100">
        <path
          d="M 20 80 L 50 20 L 80 80"
          stroke={ds.colors.dark.textPrimary}
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={lineLength}
          strokeDashoffset={strokeDashoffset}
        />
      </svg>
      <h1 style={{ fontFamily: ds.fonts.headline, fontWeight: ds.fontWeight.bold, color: ds.colors.dark.textPrimary, fontSize: 72, margin: '20px 0 0 0', ...nameAnim }}>
        [Product Name]
      </h1>
      <div style={{ fontFamily: ds.fonts.body, color: ds.colors.dark.textSecondary, fontSize: 28, display: 'flex', gap: 20, marginTop: 10 }}>
        <p style={{ margin: 0, ...taglineAnim1 }}>Trade smarter.</p>
        <p style={{ margin: 0, ...taglineAnim2 }}>Move faster.</p>
        <p style={{ margin: 0, ...taglineAnim3 }}>Win louder.</p>
      </div>
    </AbsoluteFill>
  );
};

// --- Captions Component ---
interface Word {
  text: string;
  start: number;
  end: number;
}

interface TranscriptItem {
  text: string;
  start: number;
  end: number;
}

const Captions: React.FC<{ transcript: TranscriptItem[] }> = ({ transcript }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;

  const currentPhrase = transcript.find((item) => time >= item.start && time <= item.end);

  if (!currentPhrase) {
    return null;
  }

  const words = currentPhrase.text.split(' ').map((word) => ({ text: word }));
  const phraseProgress = (time - currentPhrase.start) / (currentPhrase.end - currentPhrase.start);
  const activeWordIndex = Math.floor(phraseProgress * words.length);

  const opacity = interpolate(time, [currentPhrase.start, currentPhrase.start + 0.2], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ bottom: '10%', top: 'auto', opacity }} >
      <p style={{
        fontFamily: ds.fonts.headline,
        fontWeight: ds.fontWeight.bold,
        fontSize: 52,
        textAlign: 'center',
        lineHeight: 1.2,
        padding: '0 150px',
        color: ds.colors.dark.textSecondary,
      }}>
        {words.map((word, i) => (
          <span key={i} style={{
            color: i === activeWordIndex ? ds.colors.dark.textPrimary : ds.colors.dark.textSecondary,
            transition: 'color 0.1s linear',
            marginRight: '0.2em'
          }}>
            {word.text}
          </span>
        ))}
      </p>
    </AbsoluteFill>
  );
};

// --- Main Video Component ---

const scenes = [
  { start: 0, duration: 84, component: Scene1_Intro }, // 2.8s
  { start: 84, duration: 171, component: Scene2_UIMontage }, // 5.7s
  { start: 255, duration: 243, component: Scene3_DashboardFeatures }, // 8.1s
  { start: 498, duration: 111, component: Scene4_ValueProp }, // 3.7s
  { start: 609, duration: 120, component: Scene5_LogoReveal }, // 4s
];

export const GeneratedVideo: React.FC<{ audioFile: string; transcriptFile: string }> = ({ audioFile, transcriptFile }) => {
  const { fps } = useVideoConfig();
  const [transcript, setTranscript] = useState<TranscriptItem[] | null>(null);
  const [handle] = useState(() => delayRender());

  useEffect(() => {
    fetch(transcriptFile)
      .then((res) => res.json())
      .then((data) => {
        const speechItems = data.filter((item: any) => item.type === 'speech');
        setTranscript(speechItems);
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
    <AbsoluteFill style={{ backgroundColor: ds.colors.dark.background }}>
      <Audio src={staticFile(audioFile)} />
      {scenes.map((scene, index) => (
        <Sequence key={index} from={scene.start} durationInFrames={scene.duration}>
          <scene.component />
        </Sequence>
      ))}
      <Captions transcript={transcript} />
    </AbsoluteFill>
  );
};