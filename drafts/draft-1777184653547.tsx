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
    surface: '#1A233A',
    primary: '#00E5FF',
    secondary: '#FF3366',
    text: '#FFFFFF',
    textMuted: '#8A9BB8',
    grid: '#1E2A45'
  },
  fonts: {
    main: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  }
};

// --- SCENE 1: Intro / Hawkish Shift ---
const Scene1Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scale = spring({
    frame,
    fps,
    config: { damping: 12 }
  });

  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: 'clamp' });
  
  // Grid movement
  const translateY = interpolate(frame, [0, 300], [0, 100]);

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg, overflow: 'hidden' }}>
      {/* Animated Grid Background */}
      <div
        style={{
          position: 'absolute',
          width: '200%',
          height: '200%',
          top: '-50%',
          left: '-50%',
          backgroundImage: `linear-gradient(${tokens.colors.grid} 1px, transparent 1px), linear-gradient(90deg, ${tokens.colors.grid} 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
          transform: `translateY(${translateY}px) perspective(500px) rotateX(60deg)`,
          opacity: 0.3
        }}
      />
      
      {/* Central Abstract Element */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: '100%',
        opacity
      }}>
        <div style={{
          width: 300,
          height: 300,
          borderRadius: '50%',
          border: `2px solid ${tokens.colors.secondary}`,
          transform: `scale(${scale})`,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          boxShadow: `0 0 40px ${tokens.colors.secondary}40`
        }}>
          <div style={{
            width: 200,
            height: 200,
            borderRadius: '50%',
            backgroundColor: tokens.colors.secondary,
            opacity: 0.2,
            transform: `scale(${interpolate(frame, [0, 60, 120], [0.8, 1.2, 0.8], { extrapolateRight: 'clamp' })})`
          }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// --- SCENE 2: STAT Marker ---
const Scene2Stat: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const containerOpacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: 'clamp' });
  
  const statScale = spring({
    frame: frame - 10,
    fps,
    config: { damping: 14, mass: 0.8 }
  });

  const labelOpacity = interpolate(frame, [25, 40], [0, 1], { extrapolateRight: 'clamp' });
  const labelY = interpolate(frame, [25, 40], [20, 0], { extrapolateRight: 'clamp' });

  const changeOpacity = interpolate(frame, [40, 55], [0, 1], { extrapolateRight: 'clamp' });
  const changeScale = spring({
    frame: frame - 40,
    fps,
    config: { damping: 12 }
  });

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg, justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ opacity: containerOpacity, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        
        {/* Label */}
        <div style={{
          color: tokens.colors.textMuted,
          fontSize: 32,
          fontFamily: tokens.fonts.main,
          textTransform: 'uppercase',
          letterSpacing: 4,
          marginBottom: 20,
          opacity: labelOpacity,
          transform: `translateY(${labelY}px)`
        }}>
          Potential Fed Rate Cut Delay
        </div>

        {/* Main Stat */}
        <div style={{
          color: tokens.colors.text,
          fontSize: 180,
          fontWeight: 800,
          fontFamily: tokens.fonts.main,
          lineHeight: 1,
          transform: `scale(${statScale})`,
          textShadow: `0 0 60px ${tokens.colors.primary}60`
        }}>
          2027
        </div>

        {/* Change / Tag */}
        <div style={{
          marginTop: 40,
          backgroundColor: `${tokens.colors.secondary}20`,
          border: `1px solid ${tokens.colors.secondary}`,
          color: tokens.colors.secondary,
          padding: '12px 24px',
          borderRadius: 50,
          fontSize: 28,
          fontWeight: 600,
          fontFamily: tokens.fonts.main,
          opacity: changeOpacity,
          transform: `scale(${changeScale})`,
          boxShadow: `0 0 20px ${tokens.colors.secondary}40`
        }}>
          Hawkish Shift
        </div>

      </div>
    </AbsoluteFill>
  );
};

// --- SCENE 3: Tug of War (Fed vs Treasury) ---
const Scene3TugOfWar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: 'clamp' });
  
  // Tug of war animation
  const tugPosition = Math.sin(frame / 15) * 100; // Oscillates between -100 and 100

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg, justifyContent: 'center', alignItems: 'center', opacity }}>
      <div style={{
        width: '80%',
        height: 400,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'relative'
      }}>
        
        {/* Connecting Line */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '10%',
          right: '10%',
          height: 4,
          backgroundColor: tokens.colors.surface,
          transform: 'translateY(-50%)',
          zIndex: 0
        }} />

        {/* Glowing Indicator */}
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: 24,
          height: 24,
          borderRadius: '50%',
          backgroundColor: tokens.colors.primary,
          transform: `translate(calc(-50% + ${tugPosition}px), -50%)`,
          boxShadow: `0 0 30px ${tokens.colors.primary}`,
          zIndex: 1
        }} />

        {/* Left Entity */}
        <div style={{
          backgroundColor: tokens.colors.surface,
          padding: '40px',
          borderRadius: 20,
          border: `2px solid ${tokens.colors.grid}`,
          zIndex: 2,
          width: 300,
          textAlign: 'center'
        }}>
          <div style={{ color: tokens.colors.text, fontSize: 32, fontWeight: 700, fontFamily: tokens.fonts.main }}>
            FEDERAL<br/>RESERVE
          </div>
        </div>

        {/* Right Entity */}
        <div style={{
          backgroundColor: tokens.colors.surface,
          padding: '40px',
          borderRadius: 20,
          border: `2px solid ${tokens.colors.grid}`,
          zIndex: 2,
          width: 300,
          textAlign: 'center'
        }}>
          <div style={{ color: tokens.colors.text, fontSize: 32, fontWeight: 700, fontFamily: tokens.fonts.main }}>
            U.S.<br/>TREASURY
          </div>
        </div>

      </div>
    </AbsoluteFill>
  );
};

// --- SCENE 4: CHART Marker ---
const Scene4Chart: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const data = [
    { label: 'Q1-2025', value: 12 },
    { label: 'Q3-2025', value: 15 },
    { label: 'Q1-2026', value: 18 }
  ];
  
  const maxValue = 20; // Fixed max for scaling
  const chartHeight = 400;

  const containerOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg, padding: 80, display: 'flex', flexDirection: 'column' }}>
      
      {/* Chart Title */}
      <div style={{
        opacity: containerOpacity,
        color: tokens.colors.text,
        fontSize: 48,
        fontWeight: 700,
        fontFamily: tokens.fonts.main,
        marginBottom: 60,
        textAlign: 'center'
      }}>
        Debt Servicing % of Fed Revenue
      </div>

      {/* Chart Area */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-around',
        borderBottom: `2px solid ${tokens.colors.grid}`,
        paddingBottom: 20,
        position: 'relative',
        opacity: containerOpacity
      }}>
        
        {/* Y-Axis Grid Lines */}
        {[0, 5, 10, 15, 20].map((tick, i) => (
          <div key={i} style={{
            position: 'absolute',
            bottom: `${(tick / maxValue) * 100}%`,
            left: 0,
            right: 0,
            height: 1,
            backgroundColor: tokens.colors.grid,
            zIndex: 0
          }}>
            <span style={{
              position: 'absolute',
              left: -50,
              bottom: -10,
              color: tokens.colors.textMuted,
              fontFamily: tokens.fonts.main,
              fontSize: 16
            }}>{tick}%</span>
          </div>
        ))}

        {/* Bars */}
        {data.map((item, index) => {
          const barHeight = (item.value / maxValue) * chartHeight;
          
          const heightAnim = spring({
            frame: frame - (20 + index * 10),
            fps,
            config: { damping: 14 }
          });

          const currentHeight = heightAnim * barHeight;
          const isHighest = index === data.length - 1;

          return (
            <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1 }}>
              
              {/* Value Label */}
              <div style={{
                color: isHighest ? tokens.colors.secondary : tokens.colors.text,
                fontSize: 32,
                fontWeight: 700,
                fontFamily: tokens.fonts.main,
                marginBottom: 16,
                opacity: heightAnim > 0.5 ? 1 : 0,
                transition: 'opacity 0.3s'
              }}>
                {item.value}%
              </div>

              {/* Bar */}
              <div style={{
                width: 120,
                height: Math.max(0, currentHeight),
                backgroundColor: isHighest ? tokens.colors.secondary : tokens.colors.primary,
                borderRadius: '8px 8px 0 0',
                boxShadow: isHighest ? `0 0 30px ${tokens.colors.secondary}60` : 'none'
              }} />

              {/* X-Axis Label */}
              <div style={{
                marginTop: 30,
                color: tokens.colors.textMuted,
                fontSize: 24,
                fontFamily: tokens.fonts.main,
                fontWeight: 500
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

export const GeneratedVideo: React.FC<{ audioFile: string; transcriptFile: string; transcriptData?: any[]; fps?: number }> = ({ audioFile, fps = 30 }) => {
  
  // Scene Timings based on the provided JSON timeline
  // Scene 1: 0s to 11s
  // Scene 2: 11s to 29.5s
  // Scene 3: 29.5s to 57.3s
  // Scene 4: 57.3s to 85s
  
  const scenes = useMemo(() => [
    { id: 'intro', start: 0, duration: 11 },
    { id: 'stat', start: 11, duration: 18.5 },
    { id: 'tugofwar', start: 29.5, duration: 27.8 },
    { id: 'chart', start: 57.3, duration: 27.7 }
  ], []);

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.bg }}>
      {audioFile && <Audio src={staticFile(audioFile)} />}
      
      <Sequence from={Math.round(scenes[0].start * fps)} durationInFrames={Math.round(scenes[0].duration * fps)}>
        <Scene1Intro />
      </Sequence>

      <Sequence from={Math.round(scenes[1].start * fps)} durationInFrames={Math.round(scenes[1].duration * fps)}>
        <Scene2Stat />
      </Sequence>

      <Sequence from={Math.round(scenes[2].start * fps)} durationInFrames={Math.round(scenes[2].duration * fps)}>
        <Scene3TugOfWar />
      </Sequence>

      <Sequence from={Math.round(scenes[3].start * fps)} durationInFrames={Math.round(scenes[3].duration * fps)}>
        <Scene4Chart />
      </Sequence>
    </AbsoluteFill>
  );
};