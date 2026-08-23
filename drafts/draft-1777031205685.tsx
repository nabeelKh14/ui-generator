"use client";
import React, { useMemo } from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate, Audio, staticFile, Img } from 'remotion';

const tokens: any = {
  colors: {
    bg: '#0B0F19',
    primary: '#3B82F6',
    accent: '#EF4444',
    text: '#F3F4F6',
    textMuted: '#9CA3AF',
    grid: '#1F2937',
    cardBg: '#111827'
  },
  fonts: {
    main: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  }
};

const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  const opacity = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' });
  const yOffset = interpolate(frame, [0, fps], [40, 0], { extrapolateRight: 'clamp' });
  const scale = interpolate(frame, [0, fps * 4], [0.95, 1.05], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg, justifyContent: 'center', alignItems: 'center', fontFamily: tokens.fonts.main }}>
      <div style={{ 
        opacity, 
        transform: `translateY(${yOffset}px) scale(${scale})`, 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center',
        backgroundColor: tokens.colors.cardBg,
        padding: '80px 120px',
        borderRadius: '24px',
        border: `1px solid ${tokens.colors.grid}`,
        boxShadow: `0 20px 50px rgba(0,0,0,0.5)`
      }}>
        <div style={{ fontSize: '160px', fontWeight: '900', color: tokens.colors.text, lineHeight: '1' }}>
          2027
        </div>
        <div style={{ fontSize: '48px', color: tokens.colors.textMuted, marginTop: '24px', fontWeight: '500' }}>
          Potential Fed Rate Cut Delay
        </div>
        <div style={{ 
          marginTop: '40px', 
          padding: '16px 32px', 
          backgroundColor: 'rgba(239, 68, 68, 0.1)', 
          border: `2px solid ${tokens.colors.accent}`, 
          borderRadius: '100px',
          color: tokens.colors.accent,
          fontSize: '36px',
          fontWeight: 'bold',
          textTransform: 'uppercase',
          letterSpacing: '2px'
        }}>
          Hawkish Shift
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  const pathLength = 1500;
  const drawProgress = interpolate(frame, [fps * 0.5, fps * 2.5], [pathLength, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const opacity = interpolate(frame, [0, fps * 0.5], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg, padding: '80px', fontFamily: tokens.fonts.main, opacity }}>
      <div style={{ fontSize: '56px', fontWeight: 'bold', color: tokens.colors.text, marginBottom: '20px' }}>
        Economic Resilience
      </div>
      <div style={{ fontSize: '32px', color: tokens.colors.textMuted, marginBottom: '80px' }}>
        Labor Market & Consumer Spending
      </div>
      
      <div style={{ flex: 1, position: 'relative', borderBottom: `4px solid ${tokens.colors.grid}`, borderLeft: `4px solid ${tokens.colors.grid}` }}>
        <svg width="100%" height="100%" viewBox="0 0 1000 500" preserveAspectRatio="none" style={{ overflow: 'visible' }}>
          <defs>
            <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={tokens.colors.primary} stopOpacity="0.5" />
              <stop offset="100%" stopColor={tokens.colors.primary} stopOpacity="1" />
            </linearGradient>
          </defs>
          
          {/* Grid lines */}
          {[100, 200, 300, 400].map(y => (
            <line key={y} x1="0" y1={y} x2="1000" y2={y} stroke={tokens.colors.grid} strokeWidth="2" strokeDasharray="10 10" />
          ))}
          
          {/* Trend Line */}
          <path 
            d="M 0 450 C 200 420, 300 300, 500 250 C 700 200, 800 150, 1000 50" 
            fill="none" 
            stroke="url(#lineGrad)" 
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={pathLength}
            strokeDashoffset={drawProgress}
          />
          
          {/* Data Points */}
          {[
            { x: 0, y: 450, delay: 0.5 },
            { x: 500, y: 250, delay: 1.5 },
            { x: 1000, y: 50, delay: 2.5 }
          ].map((pt, i) => {
            const ptScale = interpolate(frame, [fps * pt.delay, fps * (pt.delay + 0.5)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            return (
              <circle 
                key={i} 
                cx={pt.x} 
                cy={pt.y} 
                r="16" 
                fill={tokens.colors.bg} 
                stroke={tokens.colors.primary} 
                strokeWidth="6"
                style={{ transform: `scale(${ptScale})`, transformOrigin: `${pt.x}px ${pt.y}px` }}
              />
            );
          })}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  const opacity = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' });
  
  // Tug of war tension animation
  const tension = Math.sin(frame / (fps * 0.2)) * 15;
  const lineOpacity = interpolate(frame, [fps, fps * 1.5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg, justifyContent: 'center', alignItems: 'center', fontFamily: tokens.fonts.main, opacity }}>
      <div style={{ fontSize: '48px', fontWeight: 'bold', color: tokens.colors.text, position: 'absolute', top: '100px' }}>
        The National Balance Sheet
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '80%', position: 'relative' }}>
        
        {/* Tension Line */}
        <div style={{ 
          position: 'absolute', 
          left: '20%', 
          right: '20%', 
          height: '8px', 
          backgroundColor: tokens.colors.textMuted,
          top: '50%',
          transform: 'translateY(-50%)',
          opacity: lineOpacity,
          zIndex: 0
        }}>
          <div style={{ 
            position: 'absolute', 
            left: '50%', 
            top: '50%', 
            width: '30px', 
            height: '30px', 
            backgroundColor: tokens.colors.accent, 
            borderRadius: '50%',
            transform: `translate(calc(-50% + ${tension}px), -50%)`,
            boxShadow: `0 0 20px ${tokens.colors.accent}`
          }} />
        </div>

        {/* Fed Box */}
        <div style={{ 
          backgroundColor: tokens.colors.cardBg, 
          padding: '60px 40px', 
          borderRadius: '20px', 
          border: `2px solid ${tokens.colors.primary}`,
          zIndex: 1,
          transform: `translateX(${tension * -0.5}px)`,
          width: '350px',
          textAlign: 'center',
          boxShadow: `0 10px 30px rgba(59, 130, 246, 0.2)`
        }}>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: tokens.colors.primary }}>Federal Reserve</div>
          <div style={{ fontSize: '24px', color: tokens.colors.textMuted, marginTop: '16px' }}>Inflation Control</div>
        </div>

        {/* Treasury Box */}
        <div style={{ 
          backgroundColor: tokens.colors.cardBg, 
          padding: '60px 40px', 
          borderRadius: '20px', 
          border: `2px solid ${tokens.colors.accent}`,
          zIndex: 1,
          transform: `translateX(${tension * -0.5}px)`,
          width: '350px',
          textAlign: 'center',
          boxShadow: `0 10px 30px rgba(239, 68, 68, 0.2)`
        }}>
          <div style={{ fontSize: '36px', fontWeight: 'bold', color: tokens.colors.accent }}>U.S. Treasury</div>
          <div style={{ fontSize: '24px', color: tokens.colors.textMuted, marginTop: '16px' }}>Debt Management</div>
        </div>

      </div>
    </AbsoluteFill>
  );
};

const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  const labels = ['Q1-2025', 'Q3-2025', 'Q1-2026'];
  const values = [12, 15, 18];
  const maxVal = 20;
  
  const titleOpacity = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg, padding: '100px', fontFamily: tokens.fonts.main }}>
      <div style={{ opacity: titleOpacity, textAlign: 'center', marginBottom: '100px' }}>
        <h2 style={{ fontSize: '56px', color: tokens.colors.text, margin: 0 }}>Debt Servicing % of Fed Revenue</h2>
        <p style={{ fontSize: '32px', color: tokens.colors.textMuted, marginTop: '20px' }}>Mathematical trajectory of current rates</p>
      </div>
      
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-around', 
        alignItems: 'flex-end', 
        height: '500px', 
        borderBottom: `4px solid ${tokens.colors.grid}`,
        position: 'relative'
      }}>
        {/* Y-Axis Labels */}
        <div style={{ position: 'absolute', left: '-60px', top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', color: tokens.colors.textMuted, fontSize: '24px', paddingBottom: '40px' }}>
          <span>20%</span>
          <span>10%</span>
          <span>0%</span>
        </div>

        {values.map((val, i) => {
          const delay = fps + (i * fps * 0.5);
          const heightProgress = interpolate(frame, [delay, delay + fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
          const barHeight = heightProgress * (val / maxVal) * 500;
          
          const isHighlight = i === 2;
          const barColor = isHighlight ? tokens.colors.accent : tokens.colors.primary;
          
          return (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '200px' }}>
              <div style={{ 
                fontSize: '48px', 
                fontWeight: 'bold', 
                color: isHighlight ? tokens.colors.accent : tokens.colors.text, 
                marginBottom: '24px', 
                opacity: heightProgress,
                transform: `translateY(${interpolate(heightProgress, [0, 1], [20, 0])}px)`
              }}>
                {val}%
              </div>
              <div style={{ 
                width: '140px', 
                height: `${barHeight}px`, 
                backgroundColor: barColor, 
                borderRadius: '12px 12px 0 0',
                boxShadow: isHighlight ? `0 0 30px rgba(239, 68, 68, 0.4)` : 'none'
              }} />
              <div style={{ 
                marginTop: '40px', 
                fontSize: '32px', 
                color: tokens.colors.textMuted,
                opacity: titleOpacity
              }}>
                {labels[i]}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const GeneratedVideo: React.FC<{ audioFile: string; transcriptFile: string; transcriptData?: any[]; fps?: number }> = ({ audioFile, transcriptData, fps: propFps }) => {
  const configFps = useVideoConfig().fps;
  const fps = propFps || configFps;

  // Fallback timings if transcriptData is missing or empty
  // Total script is ~60 seconds.
  const scenes = useMemo(() => [
    { id: 'intro', start: 0, durationInFrames: fps * 12, component: Scene1 },
    { id: 'narrative', start: fps * 12, durationInFrames: fps * 15, component: Scene2 },
    { id: 'reality', start: fps * 27, durationInFrames: fps * 15, component: Scene3 },
    { id: 'chart', start: fps * 42, durationInFrames: fps * 20, component: Scene4 },
  ], [fps]);

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg }}>
      {audioFile && <Audio src={staticFile(audioFile)} />}
      
      {scenes.map((scene) => (
        <Sequence key={scene.id} from={scene.start} durationInFrames={scene.durationInFrames}>
          <scene.component />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};