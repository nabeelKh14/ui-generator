"use client";

import React, { useMemo } from 'react';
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
    bg: '#0B0F19',
    primary: '#1E3A8A',
    primaryLight: '#3B82F6',
    secondary: '#F59E0B',
    accent: '#EF4444',
    success: '#10B981',
    text: '#F8FAFC',
    textMuted: '#94A3B8',
    grid: '#1E293B',
    surface: '#111827'
  },
  fonts: {
    main: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: '"JetBrains Mono", "Fira Code", monospace'
  }
};

// --- SCENE 1: Intro & Elevated Rates ---
const SceneIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 90 }
  });

  const lineDraw = interpolate(frame, [0, fps * 2], [0, 1000], {
    extrapolateRight: 'clamp'
  });

  const glowOpacity = interpolate(frame, [fps * 2, fps * 3], [0, 0.5], {
    extrapolateRight: 'clamp'
  });

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg, justifyContent: 'center', alignItems: 'center' }}>
      {/* Background Grid */}
      <div style={{
        position: 'absolute',
        width: '100%',
        height: '100%',
        backgroundImage: `linear-gradient(${tokens.colors.grid} 1px, transparent 1px), linear-gradient(90deg, ${tokens.colors.grid} 1px, transparent 1px)`,
        backgroundSize: '50px 50px',
        opacity: 0.3
      }} />

      {/* Abstract "Elevated Rates" Graphic */}
      <div style={{ position: 'relative', width: '800px', height: '400px' }}>
        <svg width="100%" height="100%" viewBox="0 0 800 400" style={{ overflow: 'visible' }}>
          <defs>
            <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={tokens.colors.primaryLight} />
              <stop offset="100%" stopColor={tokens.colors.accent} />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="15" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          
          {/* Grid lines */}
          {[100, 200, 300].map((y, i) => (
            <line key={i} x1="0" y1={y} x2="800" y2={y} stroke={tokens.colors.grid} strokeWidth="2" strokeDasharray="5,5" />
          ))}

          {/* The Rate Line */}
          <path
            d="M 0 350 L 200 350 L 300 150 L 450 150 L 550 50 L 800 50"
            fill="none"
            stroke="url(#lineGrad)"
            strokeWidth="8"
            strokeDasharray="1000"
            strokeDashoffset={1000 - lineDraw}
            filter="url(#glow)"
            style={{ opacity: 0.8 + glowOpacity }}
          />
          
          {/* Elevated Marker */}
          <circle 
            cx="550" 
            cy="50" 
            r={12 * progress} 
            fill={tokens.colors.accent} 
            filter="url(#glow)"
          />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

// --- SCENE 2: STAT Marker ---
const SceneStat: React.FC<{ value: string; label: string; change: string }> = ({ value, label, change }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const containerScale = spring({ frame, fps, config: { damping: 14 } });
  const textOpacity = interpolate(frame, [fps * 0.5, fps * 1.5], [0, 1], { extrapolateRight: 'clamp' });
  const yOffset = interpolate(frame, [fps * 0.5, fps * 1.5], [50, 0], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg, justifyContent: 'center', alignItems: 'center' }}>
      <div style={{
        transform: `scale(${containerScale})`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '60px 100px',
        backgroundColor: tokens.colors.surface,
        borderRadius: '24px',
        border: `2px solid ${tokens.colors.grid}`,
        boxShadow: `0 20px 50px rgba(0,0,0,0.5), 0 0 40px ${tokens.colors.secondary}20`
      }}>
        <div style={{
          fontSize: '140px',
          fontWeight: 800,
          color: tokens.colors.text,
          fontFamily: tokens.fonts.main,
          lineHeight: 1,
          marginBottom: '20px',
          textShadow: `0 0 30px ${tokens.colors.text}40`
        }}>
          {value}
        </div>
        
        <div style={{
          opacity: textOpacity,
          transform: `translateY(${yOffset}px)`,
          fontSize: '36px',
          color: tokens.colors.textMuted,
          fontFamily: tokens.fonts.main,
          fontWeight: 500,
          marginBottom: '30px',
          textAlign: 'center'
        }}>
          {label}
        </div>

        <div style={{
          opacity: textOpacity,
          transform: `translateY(${yOffset}px)`,
          backgroundColor: `${tokens.colors.secondary}20`,
          color: tokens.colors.secondary,
          padding: '12px 24px',
          borderRadius: '12px',
          fontSize: '28px',
          fontWeight: 700,
          fontFamily: tokens.fonts.main,
          letterSpacing: '2px',
          textTransform: 'uppercase'
        }}>
          {change}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// --- SCENE 3: Tug of War / Balance Sheet ---
const SceneTugOfWar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pulse = Math.sin(frame / 15) * 10;
  const shift = interpolate(frame, [0, fps * 10], [0, -40], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg, flexDirection: 'row' }}>
      {/* Left Side - Fed */}
      <div style={{
        flex: 1,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: tokens.colors.bg,
        borderRight: `4px solid ${tokens.colors.grid}`,
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          right: shift + pulse,
          fontSize: '64px',
          fontWeight: 800,
          color: tokens.colors.primaryLight,
          fontFamily: tokens.fonts.main,
          opacity: 0.8,
          whiteSpace: 'nowrap'
        }}>
          FEDERAL RESERVE
        </div>
      </div>

      {/* Right Side - Treasury */}
      <div style={{
        flex: 1,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: tokens.colors.surface,
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute',
          left: -shift - pulse,
          fontSize: '64px',
          fontWeight: 800,
          color: tokens.colors.accent,
          fontFamily: tokens.fonts.main,
          opacity: 0.8,
          whiteSpace: 'nowrap'
        }}>
          U.S. TREASURY
        </div>
      </div>

      {/* Center Tension Line */}
      <div style={{
        position: 'absolute',
        left: '50%',
        top: '20%',
        bottom: '20%',
        width: '8px',
        transform: `translateX(-50%) translateX(${shift + pulse}px)`,
        backgroundColor: tokens.colors.text,
        boxShadow: `0 0 20px ${tokens.colors.text}`
      }} />
    </AbsoluteFill>
  );
};

// --- SCENE 4: CHART Marker ---
const SceneChart: React.FC<{ data: { label: string; val: number }[]; title: string }> = ({ data, title }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const maxVal = 20; // Hardcoded max for scaling based on data (12, 15, 18)
  const chartHeight = 500;

  const titleOpacity = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg, padding: '80px' }}>
      <div style={{
        opacity: titleOpacity,
        fontSize: '48px',
        fontWeight: 700,
        color: tokens.colors.text,
        fontFamily: tokens.fonts.main,
        marginBottom: '60px',
        textAlign: 'center'
      }}>
        {title}
      </div>

      <div style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'center',
        gap: '80px',
        height: `${chartHeight}px`,
        borderBottom: `4px solid ${tokens.colors.grid}`,
        paddingBottom: '20px',
        position: 'relative'
      }}>
        {/* Y-Axis Labels */}
        <div style={{ position: 'absolute', left: '10%', top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', color: tokens.colors.textMuted, fontFamily: tokens.fonts.mono, fontSize: '24px' }}>
          <span>20%</span>
          <span>10%</span>
          <span>0%</span>
        </div>

        {data.map((item, index) => {
          const delay = index * (fps * 0.3);
          const barProgress = spring({
            frame: Math.max(0, frame - delay),
            fps,
            config: { damping: 12 }
          });
          
          const currentHeight = (item.val / maxVal) * chartHeight * barProgress;
          const isHighest = item.val === Math.max(...data.map(d => d.val));

          return (
            <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '120px' }}>
              <div style={{
                fontSize: '32px',
                fontWeight: 700,
                color: isHighest ? tokens.colors.accent : tokens.colors.text,
                fontFamily: tokens.fonts.mono,
                marginBottom: '16px',
                opacity: barProgress > 0.5 ? 1 : 0,
                transform: `translateY(${interpolate(barProgress, [0.5, 1], [20, 0], { extrapolateRight: 'clamp' })}px)`
              }}>
                {item.val}%
              </div>
              
              <div style={{
                width: '100%',
                height: `${currentHeight}px`,
                backgroundColor: isHighest ? tokens.colors.accent : tokens.colors.primaryLight,
                borderRadius: '8px 8px 0 0',
                boxShadow: isHighest ? `0 0 30px ${tokens.colors.accent}60` : 'none'
              }} />
              
              <div style={{
                marginTop: '24px',
                fontSize: '24px',
                color: tokens.colors.textMuted,
                fontFamily: tokens.fonts.main,
                fontWeight: 600
              }}>
                {item.label}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// --- MAIN VIDEO COMPONENT ---
export const GeneratedVideo: React.FC<{ audioFile: string; transcriptFile: string; transcriptData?: any[]; fps?: number }> = ({ audioFile, fps: externalFps }) => {
  const fps = externalFps || 30;

  // Define scenes based on the JSON timeline timestamps
  const scenes = useMemo(() => [
    { id: 'intro', start: 0, duration: 11 },
    { id: 'stat', start: 11, duration: 18.5 },
    { id: 'tug-of-war', start: 29.5, duration: 27.8 },
    { id: 'chart', start: 57.3, duration: 27.7 }
  ], []);

  const chartData = [
    { label: 'Q1-2025', val: 12 },
    { label: 'Q3-2025', val: 15 },
    { label: 'Q1-2026', val: 18 }
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg }}>
      {audioFile && <Audio src={staticFile(audioFile)} />}

      {scenes.map((scene) => {
        const startFrame = Math.round(scene.start * fps);
        const durationInFrames = Math.round(scene.duration * fps);

        return (
          <Sequence key={scene.id} from={startFrame} durationInFrames={durationInFrames}>
            {scene.id === 'intro' && <SceneIntro />}
            {scene.id === 'stat' && (
              <SceneStat 
                value="2027" 
                label="Potential Fed Rate Cut Delay" 
                change="Hawkish Shift" 
              />
            )}
            {scene.id === 'tug-of-war' && <SceneTugOfWar />}
            {scene.id === 'chart' && (
              <SceneChart 
                data={chartData} 
                title="Debt Servicing % of Fed Revenue" 
              />
            )}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};