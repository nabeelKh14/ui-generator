"use client";

import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Sequence,
  Audio,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  staticFile,
  Img,
  spring
} from 'remotion';

const tokens: any = {
  colors: {
    bg: '#0B0F19',
    surface: '#1A2235',
    primary: '#00E5FF',
    danger: '#FF4D4D',
    warning: '#F5A623',
    text: '#FFFFFF',
    textMuted: '#8B949E',
    grid: '#2A3441'
  },
  fonts: {
    main: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: '"JetBrains Mono", "Fira Code", monospace'
  }
};

const Scene1_Stat: React.FC<{ fps: number }> = ({ fps }) => {
  const frame = useCurrentFrame();
  
  const opacity = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' });
  const scale = spring({ frame, fps, config: { damping: 12 } });
  
  const statValue = "2027";
  const statLabel = "Potential Fed Rate Cut Delay";
  const statChange = "Hawkish Shift";

  const changeOpacity = interpolate(frame, [fps * 1.5, fps * 2], [0, 1], { extrapolateRight: 'clamp' });
  const changeY = interpolate(frame, [fps * 1.5, fps * 2], [20, 0], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg, justifyContent: 'center', alignItems: 'center', color: tokens.colors.text, fontFamily: tokens.fonts.main }}>
      <div style={{ opacity, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
        <div style={{ fontSize: '140px', fontWeight: 900, color: tokens.colors.primary, transform: `scale(${scale})`, textShadow: `0 0 40px ${tokens.colors.primary}40`, lineHeight: 1 }}>
          {statValue}
        </div>
        <div style={{ fontSize: '40px', fontWeight: 600, marginTop: '20px', color: tokens.colors.text, letterSpacing: '-0.02em' }}>
          {statLabel}
        </div>
        <div style={{ 
          opacity: changeOpacity, 
          transform: `translateY(${changeY}px)`, 
          marginTop: '30px', 
          padding: '12px 24px', 
          backgroundColor: `${tokens.colors.danger}20`, 
          color: tokens.colors.danger, 
          borderRadius: '100px', 
          fontSize: '28px', 
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          border: `1px solid ${tokens.colors.danger}40`
        }}>
          {statChange}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene2_Narrative: React.FC<{ fps: number }> = ({ fps }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  
  const opacity = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' });
  
  const lineProgress = interpolate(frame, [fps, fps * 4], [0, width], { extrapolateRight: 'clamp' });
  const pulse = Math.sin(frame / 10) * 0.5 + 0.5;
  const pulseColor = pulse > 0.5 ? tokens.colors.primary : tokens.colors.textMuted;

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg, opacity, fontFamily: tokens.fonts.main }}>
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '60px', marginBottom: '80px' }}>
          {['Labor Market', 'Consumer Spending', 'High Rates'].map((text, i) => {
            const itemOpacity = interpolate(frame, [fps + (i * fps * 0.5), fps * 1.5 + (i * fps * 0.5)], [0, 1], { extrapolateRight: 'clamp' });
            const itemY = interpolate(frame, [fps + (i * fps * 0.5), fps * 1.5 + (i * fps * 0.5)], [40, 0], { extrapolateRight: 'clamp' });
            return (
              <div key={i} style={{
                opacity: itemOpacity,
                transform: `translateY(${itemY}px)`,
                padding: '30px 40px',
                backgroundColor: tokens.colors.surface,
                borderRadius: '20px',
                border: `1px solid ${tokens.colors.grid}`,
                fontSize: '32px',
                fontWeight: 600,
                color: tokens.colors.text,
                boxShadow: '0 20px 40px rgba(0,0,0,0.4)'
              }}>
                {text}
              </div>
            );
          })}
        </div>
        
        <div style={{ width: '80%', height: '4px', backgroundColor: tokens.colors.grid, position: 'relative', borderRadius: '2px', overflow: 'hidden' }}>
          <div style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: lineProgress,
            backgroundColor: tokens.colors.primary,
            boxShadow: `0 0 20px ${tokens.colors.primary}`
          }} />
        </div>
        <div style={{ marginTop: '30px', fontSize: '24px', color: tokens.colors.textMuted, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          Economic Resilience Model
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Scene3_TugOfWar: React.FC<{ fps: number }> = ({ fps }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' });
  
  const tension = Math.sin(frame / 5) * 10;
  
  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg, opacity, fontFamily: tokens.fonts.main, justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ fontSize: '48px', fontWeight: 800, color: tokens.colors.text, marginBottom: '100px', letterSpacing: '-0.02em' }}>
        The National Balance Sheet
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'center', position: 'relative' }}>
        <div style={{
          padding: '40px 60px',
          backgroundColor: tokens.colors.surface,
          border: `2px solid ${tokens.colors.primary}`,
          borderRadius: '20px',
          fontSize: '40px',
          fontWeight: 700,
          color: tokens.colors.primary,
          transform: `translateX(${tension}px)`,
          zIndex: 2,
          boxShadow: `0 0 40px ${tokens.colors.primary}20`
        }}>
          FEDERAL RESERVE
        </div>
        
        <div style={{
          width: '300px',
          height: '8px',
          background: `linear-gradient(90deg, ${tokens.colors.primary}, ${tokens.colors.danger})`,
          margin: '0 -20px',
          zIndex: 1,
          opacity: 0.8
        }} />
        
        <div style={{
          padding: '40px 60px',
          backgroundColor: tokens.colors.surface,
          border: `2px solid ${tokens.colors.danger}`,
          borderRadius: '20px',
          fontSize: '40px',
          fontWeight: 700,
          color: tokens.colors.danger,
          transform: `translateX(${tension}px)`,
          zIndex: 2,
          boxShadow: `0 0 40px ${tokens.colors.danger}20`
        }}>
          U.S. TREASURY
        </div>
      </div>
      
      <div style={{ marginTop: '100px', fontSize: '32px', color: tokens.colors.warning, fontWeight: 500, opacity: interpolate(frame, [fps*2, fps*3], [0, 1], { extrapolateRight: 'clamp' }) }}>
        Unsustainable Mathematics
      </div>
    </AbsoluteFill>
  );
};

const Scene4_Chart: React.FC<{ fps: number }> = ({ fps }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' });
  
  const labels = ['Q1-2025', 'Q3-2025', 'Q1-2026'];
  const values = [12, 15, 18];
  const maxValue = 20;
  const chartHeight = 400;
  
  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg, opacity, fontFamily: tokens.fonts.main, padding: '80px' }}>
      <div style={{ fontSize: '48px', fontWeight: 800, color: tokens.colors.text, marginBottom: '20px' }}>
        Debt Servicing % of Fed Revenue
      </div>
      <div style={{ fontSize: '24px', color: tokens.colors.textMuted, marginBottom: '80px' }}>
        Deloitte Report • March 27, 2026
      </div>
      
      <div style={{ display: 'flex', alignItems: 'flex-end', height: `${chartHeight}px`, gap: '80px', paddingLeft: '40px', borderBottom: `2px solid ${tokens.colors.grid}`, position: 'relative' }}>
        {/* Y-Axis Labels */}
        <div style={{ position: 'absolute', left: '-40px', top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', color: tokens.colors.textMuted, fontSize: '20px', fontFamily: tokens.fonts.mono }}>
          <span>20%</span>
          <span>10%</span>
          <span>0%</span>
        </div>
        
        {/* Grid Lines */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: '2px', backgroundColor: tokens.colors.grid, opacity: 0.5 }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: '2px', backgroundColor: tokens.colors.grid, opacity: 0.5 }} />

        {values.map((val, i) => {
          const barStartFrame = fps + (i * fps * 0.5);
          const barHeight = interpolate(frame, [barStartFrame, barStartFrame + fps], [0, (val / maxValue) * chartHeight], { extrapolateRight: 'clamp' });
          const textOpacity = interpolate(frame, [barStartFrame + fps, barStartFrame + fps + 15], [0, 1], { extrapolateRight: 'clamp' });
          
          const isHighlight = i === values.length - 1;
          const barColor = isHighlight ? tokens.colors.danger : tokens.colors.primary;
          
          return (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '120px' }}>
              <div style={{ 
                opacity: textOpacity, 
                marginBottom: '20px', 
                fontSize: '36px', 
                fontWeight: 800, 
                color: barColor,
                fontFamily: tokens.fonts.mono
              }}>
                {val}%
              </div>
              <div style={{
                width: '100%',
                height: `${barHeight}px`,
                backgroundColor: barColor,
                borderRadius: '8px 8px 0 0',
                boxShadow: isHighlight ? `0 0 30px ${tokens.colors.danger}60` : 'none'
              }} />
              <div style={{ 
                marginTop: '20px', 
                fontSize: '24px', 
                color: tokens.colors.textMuted,
                fontWeight: 600
              }}>
                {labels[i]}
              </div>
            </div>
          );
        })}
      </div>
      
      <div style={{ 
        position: 'absolute', 
        bottom: '80px', 
        right: '80px', 
        opacity: interpolate(frame, [fps * 4, fps * 5], [0, 1], { extrapolateRight: 'clamp' }),
        padding: '30px',
        backgroundColor: `${tokens.colors.danger}15`,
        border: `1px solid ${tokens.colors.danger}40`,
        borderRadius: '16px',
        maxWidth: '400px'
      }}>
        <div style={{ fontSize: '24px', color: tokens.colors.danger, fontWeight: 700, lineHeight: 1.4 }}>
          "Mathematically guaranteed to climb, threatening to crowd out standard spending."
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const GeneratedVideo: React.FC<{ audioFile: string; transcriptFile: string; transcriptData?: any[]; fps?: number }> = ({ audioFile, transcriptFile, transcriptData, fps = 30 }) => {
  
  // Estimated timings based on script word count and standard pacing
  const scenes = useMemo(() => [
    { id: 'scene1', start: 0, duration: fps * 12, component: Scene1_Stat },
    { id: 'scene2', start: fps * 12, duration: fps * 12, component: Scene2_Narrative },
    { id: 'scene3', start: fps * 24, duration: fps * 14, component: Scene3_TugOfWar },
    { id: 'scene4', start: fps * 38, duration: fps * 22, component: Scene4_Chart },
  ], [fps]);

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg }}>
      {audioFile && <Audio src={staticFile(audioFile)} />}
      
      {scenes.map((scene) => (
        <Sequence key={scene.id} from={scene.start} durationInFrames={scene.duration}>
          <scene.component fps={fps} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};