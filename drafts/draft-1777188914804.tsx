"use client";

import React from 'react';
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Audio,
  staticFile,
  Img
} from 'remotion';

const tokens: any = {
  colors: {
    primary: '#0A2540',
    secondary: '#635BFF',
    accent: '#00D4B6',
    background: '#F6F9FC',
    surface: '#FFFFFF',
    textDark: '#425466',
    textLight: '#FFFFFF',
    danger: '#FF4A5A'
  },
  typography: {
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    titleSize: '80px',
    subtitleSize: '40px',
    statSize: '120px'
  },
  shadows: {
    card: '0 13px 27px -5px rgba(50,50,93,0.25), 0 8px 16px -8px rgba(0,0,0,0.3)'
  }
};

const StatCounter: React.FC<{
  value: number;
  label: string;
  prefix?: string;
  suffix?: string;
  color?: string;
  delay?: number;
}> = ({ value, label, prefix = "", suffix = "", color = tokens.colors.primary, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  const progress = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 14, mass: 1, stiffness: 100 }
  });
  
  const currentVal = Math.floor(interpolate(progress, [0, 1], [0, value]));
  const formatted = currentVal.toLocaleString();
  
  const opacity = interpolate(frame - delay, [0, 15], [0, 1], { extrapolateRight: 'clamp' });
  const translateY = interpolate(frame - delay, [0, 15], [20, 0], { extrapolateRight: 'clamp' });

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      opacity,
      transform: `translateY(${translateY}px)`,
      fontFamily: tokens.typography.fontFamily
    }}>
      <div style={{
        fontSize: tokens.typography.statSize,
        fontWeight: 800,
        color: color,
        lineHeight: 1.1
      }}>
        {prefix}{formatted}{suffix}
      </div>
      <div style={{
        fontSize: tokens.typography.subtitleSize,
        fontWeight: 600,
        color: tokens.colors.textDark,
        textTransform: 'uppercase',
        letterSpacing: '2px'
      }}>
        {label}
      </div>
    </div>
  );
};

const Scene1Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  const scale = spring({ frame, fps, config: { damping: 12 } });
  const opacity = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.primary, justifyContent: 'center', alignItems: 'center' }}>
      <div style={{
        opacity,
        transform: `scale(${interpolate(scale, [0, 1], [0.8, 1])})`,
        textAlign: 'center',
        fontFamily: tokens.typography.fontFamily
      }}>
        <h1 style={{ color: tokens.colors.accent, fontSize: '50px', letterSpacing: '4px', marginBottom: '20px' }}>
          U.S. TRADE REVERSAL
        </h1>
        <h2 style={{ color: tokens.colors.textLight, fontSize: '100px', fontWeight: 900, margin: 0, lineHeight: 1 }}>
          MASSIVE<br/>REFUND RACE
        </h2>
      </div>
      
      {/* Decorative animated lines */}
      <div style={{
        position: 'absolute',
        bottom: '10%',
        width: '100%',
        height: '4px',
        backgroundColor: tokens.colors.secondary,
        transform: `scaleX(${interpolate(frame, [15, 45], [0, 1], { extrapolateRight: 'clamp' })})`,
        transformOrigin: 'left'
      }} />
    </AbsoluteFill>
  );
};

const Scene2Portal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  const card1Y = spring({ frame: frame - 10, fps, config: { damping: 14 } });
  const card2Y = spring({ frame: frame - 25, fps, config: { damping: 14 } });

  const cardStyle: React.CSSProperties = {
    backgroundColor: tokens.colors.surface,
    borderRadius: '24px',
    padding: '60px',
    width: '40%',
    boxShadow: tokens.shadows.card,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    fontFamily: tokens.typography.fontFamily
  };

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', padding: '0 5%' }}>
      <div style={{
        ...cardStyle,
        transform: `translateY(${interpolate(card1Y, [0, 1], [100, 0])}px)`,
        opacity: interpolate(frame - 10, [0, 15], [0, 1], { extrapolateRight: 'clamp' })
      }}>
        <div style={{ fontSize: '80px', fontWeight: 800, color: tokens.colors.secondary }}>APR 20</div>
        <div style={{ fontSize: '32px', color: tokens.colors.textDark, marginTop: '20px', fontWeight: 600 }}>Customs Portal Launched</div>
      </div>

      <div style={{
        ...cardStyle,
        transform: `translateY(${interpolate(card2Y, [0, 1], [100, 0])}px)`,
        opacity: interpolate(frame - 25, [0, 15], [0, 1], { extrapolateRight: 'clamp' })
      }}>
        <div style={{ fontSize: '80px', fontWeight: 800, color: tokens.colors.danger }}>ILLEGAL</div>
        <div style={{ fontSize: '32px', color: tokens.colors.textDark, marginTop: '20px', fontWeight: 600 }}>Supreme Court Ruling</div>
      </div>
    </AbsoluteFill>
  );
};

const Scene3System: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  const box1Progress = spring({ frame: frame - 10, fps });
  const lineProgress = spring({ frame: frame - 30, fps });
  const box2Progress = spring({ frame: frame - 50, fps });

  const boxStyle: React.CSSProperties = {
    backgroundColor: tokens.colors.surface,
    padding: '40px 80px',
    borderRadius: '16px',
    fontSize: '60px',
    fontWeight: 800,
    color: tokens.colors.primary,
    fontFamily: tokens.typography.fontFamily,
    boxShadow: tokens.shadows.card,
    zIndex: 2
  };

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.secondary, justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', width: '80%', justifyContent: 'space-between', position: 'relative' }}>
        
        <div style={{
          ...boxStyle,
          transform: `scale(${interpolate(box1Progress, [0, 1], [0.5, 1])})`,
          opacity: box1Progress
        }}>
          IEEPA Tariffs
        </div>

        {/* Connecting Line */}
        <div style={{
          position: 'absolute',
          left: '30%',
          right: '30%',
          height: '8px',
          backgroundColor: tokens.colors.accent,
          transformOrigin: 'left',
          transform: `scaleX(${interpolate(lineProgress, [0, 1], [0, 1])})`,
          zIndex: 1
        }} />

        <div style={{
          ...boxStyle,
          backgroundColor: tokens.colors.accent,
          transform: `scale(${interpolate(box2Progress, [0, 1], [0.5, 1])})`,
          opacity: box2Progress
        }}>
          CAPE System
        </div>

      </div>
      
      <div style={{
        position: 'absolute',
        bottom: '20%',
        color: tokens.colors.textLight,
        fontSize: '40px',
        fontFamily: tokens.typography.fontFamily,
        fontWeight: 600,
        opacity: interpolate(frame - 70, [0, 20], [0, 1], { extrapolateRight: 'clamp' })
      }}>
        Filing for Refunds
      </div>
    </AbsoluteFill>
  );
};

const Scene4Stats: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background, justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
      <div style={{
        fontSize: '50px',
        fontWeight: 800,
        color: tokens.colors.secondary,
        fontFamily: tokens.typography.fontFamily,
        marginBottom: '60px',
        textTransform: 'uppercase',
        letterSpacing: '2px'
      }}>
        The Scale is Huge
      </div>
      
      <div style={{ display: 'flex', width: '100%', justifyContent: 'space-around' }}>
        <StatCounter 
          value={56497} 
          label="Importers Completed" 
          color={tokens.colors.primary}
          delay={15}
        />
        <StatCounter 
          value={127} 
          prefix="$"
          suffix="B"
          label="Eligible Refunds" 
          color={tokens.colors.accent}
          delay={45}
        />
      </div>
    </AbsoluteFill>
  );
};

const Scene5Impact: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.primary, justifyContent: 'center', alignItems: 'center', flexDirection: 'column' }}>
      <div style={{
        fontSize: '50px',
        fontWeight: 800,
        color: tokens.colors.accent,
        fontFamily: tokens.typography.fontFamily,
        marginBottom: '60px',
        textTransform: 'uppercase',
        letterSpacing: '2px'
      }}>
        Enormous Financial Impact
      </div>
      
      <div style={{ display: 'flex', width: '100%', justifyContent: 'space-around' }}>
        <StatCounter 
          value={330000} 
          label="Importers Paid" 
          color={tokens.colors.textLight}
          delay={15}
        />
        <StatCounter 
          value={53} 
          suffix="M"
          label="Shipments" 
          color={tokens.colors.secondary}
          delay={45}
        />
      </div>
    </AbsoluteFill>
  );
};

const Scene6Conclusion: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  const progress = spring({ frame: frame - 20, fps, config: { damping: 20, stiffness: 60 } });
  
  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background, justifyContent: 'center', alignItems: 'center' }}>
      <div style={{
        fontFamily: tokens.typography.fontFamily,
        textAlign: 'center',
        width: '80%'
      }}>
        <h2 style={{
          fontSize: '70px',
          fontWeight: 900,
          color: tokens.colors.primary,
          marginBottom: '40px',
          opacity: interpolate(frame, [0, 20], [0, 1], { extrapolateRight: 'clamp' }),
          transform: `translateY(${interpolate(frame, [0, 20], [20, 0], { extrapolateRight: 'clamp' })}px)`
        }}>
          HOW FAST CAN BUSINESSES NAVIGATE THE SYSTEM?
        </h2>
        
        {/* Animated Progress/Loading Bar representing navigation/speed */}
        <div style={{
          width: '100%',
          height: '24px',
          backgroundColor: '#E2E8F0',
          borderRadius: '12px',
          overflow: 'hidden',
          marginTop: '60px',
          opacity: interpolate(frame - 20, [0, 10], [0, 1], { extrapolateRight: 'clamp' })
        }}>
          <div style={{
            width: `${interpolate(progress, [0, 1], [0, 100])}%`,
            height: '100%',
            backgroundColor: tokens.colors.accent,
            borderRadius: '12px'
          }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const GeneratedVideo: React.FC<{ audioFile: string; transcriptFile: string; transcriptData?: any[]; fps?: number }> = ({ audioFile, fps = 30 }) => {
  
  // Define scenes with estimated durations based on standard reading speed of the script
  // Total script is ~140 words. At 150wpm, that's ~56 seconds.
  // 56s * 30fps = 1680 frames total.
  const scenes = [
    { id: 'intro', component: Scene1Intro, durationInFrames: 240 },      // 0 - 8s
    { id: 'portal', component: Scene2Portal, durationInFrames: 300 },    // 8 - 18s
    { id: 'system', component: Scene3System, durationInFrames: 300 },    // 18 - 28s
    { id: 'stats', component: Scene4Stats, durationInFrames: 360 },      // 28 - 40s
    { id: 'impact', component: Scene5Impact, durationInFrames: 240 },    // 40 - 48s
    { id: 'conclusion', component: Scene6Conclusion, durationInFrames: 240 } // 48 - 56s
  ];

  let currentStart = 0;

  return (
    <AbsoluteFill>
      {audioFile && <Audio src={staticFile(audioFile)} />}
      
      {scenes.map((scene, index) => {
        const startFrame = currentStart;
        currentStart += scene.durationInFrames;
        
        const SceneComponent = scene.component;
        
        return (
          <Sequence
            key={scene.id}
            from={startFrame}
            durationInFrames={scene.durationInFrames}
            name={`Scene ${index + 1}: ${scene.id}`}
          >
            <SceneComponent />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};