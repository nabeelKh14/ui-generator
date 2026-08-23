"use client";

import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  staticFile,
  Img,
} from 'remotion';

const tokens: any = {
  colors: {
    background: '#0B0F19',
    surface: '#1A2235',
    primary: '#3B82F6',
    accent: '#EF4444', // Red for hawkish/debt
    text: '#F8FAFC',
    textMuted: '#94A3B8',
    grid: '#1E293B',
  },
  fonts: {
    main: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: '"JetBrains Mono", "Fira Code", monospace',
  },
};

// --- Helper Components ---

const BackgroundGrid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const translateY = interpolate(frame % (fps * 4), [0, fps * 4], [0, 40]);

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          top: -40,
          left: 0,
          right: 0,
          bottom: -40,
          backgroundImage: `linear-gradient(${tokens.colors.grid} 1px, transparent 1px), linear-gradient(90deg, ${tokens.colors.grid} 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
          transform: `translateY(${translateY}px)`,
          opacity: 0.3,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at 50% 50%, transparent 0%, ${tokens.colors.background} 100%)`,
        }}
      />
    </AbsoluteFill>
  );
};

// --- Visual Data Markers ---

const StatMarker: React.FC<{ value: string; label: string; change: string }> = ({ value, label, change }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const opacity = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' });
  const translateY = interpolate(frame, [0, fps], [40, 0], { extrapolateRight: 'clamp' });
  const scale = interpolate(frame, [0, fps], [0.9, 1], { extrapolateRight: 'clamp' });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        width: '100%',
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        fontFamily: tokens.fonts.main,
      }}
    >
      <div
        style={{
          backgroundColor: tokens.colors.surface,
          padding: '60px 100px',
          borderRadius: '24px',
          border: `1px solid ${tokens.colors.grid}`,
          boxShadow: `0 25px 50px -12px rgba(0, 0, 0, 0.5)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div style={{ fontSize: '32px', color: tokens.colors.textMuted, marginBottom: '20px', textTransform: 'uppercase', letterSpacing: '2px' }}>
          {label}
        </div>
        <div style={{ fontSize: '140px', fontWeight: 800, color: tokens.colors.text, lineHeight: 1, marginBottom: '30px', fontFamily: tokens.fonts.mono }}>
          {value}
        </div>
        <div
          style={{
            fontSize: '28px',
            color: tokens.colors.accent,
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            padding: '12px 24px',
            borderRadius: '12px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <span style={{ fontSize: '32px' }}>↑</span> {change}
        </div>
      </div>
    </div>
  );
};

const BarChartMarker: React.FC<{ dataStr: string; label: string }> = ({ dataStr, label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Parse data: "Q1-2025,Q3-2025,Q1-2026:12,15,18"
  const parsed = useMemo(() => {
    try {
      const [labelsPart, valuesPart] = dataStr.split(':');
      const labels = labelsPart.split(',');
      const values = valuesPart.split(',').map(Number);
      return { labels, values };
    } catch (e) {
      return { labels: [], values: [] };
    }
  }, [dataStr]);

  const maxVal = 20; // Hardcoded scale based on data (18 is max)
  const chartHeight = 400;

  const containerOpacity = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        width: '100%',
        opacity: containerOpacity,
        fontFamily: tokens.fonts.main,
      }}
    >
      <div
        style={{
          backgroundColor: tokens.colors.surface,
          padding: '60px',
          borderRadius: '24px',
          border: `1px solid ${tokens.colors.grid}`,
          width: '80%',
          maxWidth: '1000px',
        }}
      >
        <h2 style={{ color: tokens.colors.text, fontSize: '36px', margin: '0 0 60px 0', textAlign: 'center', fontWeight: 600 }}>
          {label}
        </h2>
        
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: `${chartHeight}px`, borderBottom: `2px solid ${tokens.colors.grid}`, paddingBottom: '20px' }}>
          {parsed.values.map((val, idx) => {
            // Stagger animations
            const startFrame = fps + (idx * (fps / 3));
            const barProgress = interpolate(frame, [startFrame, startFrame + fps], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            const currentHeight = barProgress * ((val / maxVal) * chartHeight);
            
            return (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '120px' }}>
                <div
                  style={{
                    opacity: barProgress,
                    color: tokens.colors.accent,
                    fontSize: '32px',
                    fontWeight: 'bold',
                    marginBottom: '16px',
                    fontFamily: tokens.fonts.mono,
                  }}
                >
                  {val}%
                </div>
                <div
                  style={{
                    width: '100%',
                    height: `${currentHeight}px`,
                    backgroundColor: tokens.colors.accent,
                    borderRadius: '8px 8px 0 0',
                    boxShadow: `0 0 20px rgba(239, 68, 68, ${0.3 * barProgress})`,
                  }}
                />
                <div style={{ position: 'absolute', bottom: '20px', color: tokens.colors.textMuted, fontSize: '24px', fontWeight: 500, transform: 'translateY(60px)' }}>
                  {parsed.labels[idx]}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// --- Scenes ---

const Scene1: React.FC = () => {
  return (
    <AbsoluteFill>
      <BackgroundGrid />
      <StatMarker value="2027" label="Potential Fed Rate Cut Delay" change="Hawkish Shift" />
    </AbsoluteFill>
  );
};

const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  const opacity = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' });
  const pulse = Math.sin(frame / 10) * 0.1 + 0.9;

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background, justifyContent: 'center', alignItems: 'center' }}>
      <BackgroundGrid />
      <div style={{ opacity, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div 
          style={{ 
            width: '300px', 
            height: '300px', 
            borderRadius: '50%', 
            border: `4px solid ${tokens.colors.primary}`,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            transform: `scale(${pulse})`,
            boxShadow: `0 0 60px rgba(59, 130, 246, 0.2)`
          }}
        >
          <div style={{ color: tokens.colors.primary, fontSize: '48px', fontWeight: 'bold', textAlign: 'center', fontFamily: tokens.fonts.main }}>
            ECONOMIC<br/>RESILIENCE
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  const splitProgress = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' });
  const leftWidth = `${splitProgress * 50}%`;
  const rightWidth = `${splitProgress * 50}%`;

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background, flexDirection: 'row' }}>
      <div style={{ width: leftWidth, height: '100%', backgroundColor: tokens.colors.surface, display: 'flex', justifyContent: 'center', alignItems: 'center', borderRight: `2px solid ${tokens.colors.grid}`, overflow: 'hidden' }}>
        <div style={{ color: tokens.colors.text, fontSize: '64px', fontWeight: 'bold', fontFamily: tokens.fonts.main, opacity: splitProgress }}>
          FEDERAL RESERVE
        </div>
      </div>
      <div style={{ width: rightWidth, height: '100%', backgroundColor: tokens.colors.background, display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
        <div style={{ color: tokens.colors.textMuted, fontSize: '64px', fontWeight: 'bold', fontFamily: tokens.fonts.main, opacity: splitProgress }}>
          US TREASURY
        </div>
      </div>
      
      {/* VS Badge */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        backgroundColor: tokens.colors.accent,
        color: '#fff',
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: '32px',
        fontWeight: 'bold',
        fontFamily: tokens.fonts.main,
        opacity: interpolate(frame, [fps, fps + 15], [0, 1], { extrapolateRight: 'clamp' }),
        boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
      }}>
        VS
      </div>
    </AbsoluteFill>
  );
};

const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  const opacity = interpolate(frame, [0, fps], [0, 1], { extrapolateRight: 'clamp' });
  const rotation = interpolate(frame, [0, fps * 5], [-5, 5], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background, justifyContent: 'center', alignItems: 'center' }}>
      <BackgroundGrid />
      <div style={{ opacity, transform: `rotate(${rotation}deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ 
          width: '600px', 
          height: '20px', 
          backgroundColor: tokens.colors.grid, 
          position: 'relative',
          borderRadius: '10px'
        }}>
          <div style={{
            position: 'absolute',
            left: '50%',
            top: '-20px',
            bottom: '-20px',
            width: '4px',
            backgroundColor: tokens.colors.accent,
            transform: 'translateX(-50%)'
          }} />
          
          {/* Weights */}
          <div style={{ position: 'absolute', left: '10%', top: '-60px', color: tokens.colors.text, fontSize: '32px', fontFamily: tokens.fonts.main, fontWeight: 'bold' }}>INFLATION</div>
          <div style={{ position: 'absolute', right: '10%', top: '-60px', color: tokens.colors.text, fontSize: '32px', fontFamily: tokens.fonts.main, fontWeight: 'bold' }}>DEBT</div>
        </div>
        <div style={{
          width: 0,
          height: 0,
          borderLeft: '30px solid transparent',
          borderRight: '30px solid transparent',
          borderBottom: `40px solid ${tokens.colors.surface}`,
          marginTop: '10px'
        }} />
      </div>
    </AbsoluteFill>
  );
};

const Scene5: React.FC = () => {
  return (
    <AbsoluteFill>
      <BackgroundGrid />
      <BarChartMarker dataStr="Q1-2025,Q3-2025,Q1-2026:12,15,18" label="Debt Servicing % of Fed Revenue" />
    </AbsoluteFill>
  );
};

// --- Main Video Component ---

export const GeneratedVideo: React.FC<{
  audioFile: string;
  transcriptFile: string;
  transcriptData?: any[];
  fps?: number;
}> = ({ audioFile, transcriptFile, transcriptData, fps = 30 }) => {
  
  // Define scenes with start and duration in seconds
  // Approximated based on script reading pace
  const scenes = [
    { id: 'scene1', component: Scene1, startInSeconds: 0, durationInSeconds: 8 },
    { id: 'scene2', component: Scene2, startInSeconds: 8, durationInSeconds: 10 },
    { id: 'scene3', component: Scene3, startInSeconds: 18, durationInSeconds: 7 },
    { id: 'scene4', component: Scene4, startInSeconds: 25, durationInSeconds: 7 },
    { id: 'scene5', component: Scene5, startInSeconds: 32, durationInSeconds: 13 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: tokens.colors.background }}>
      {audioFile && <Audio src={staticFile(audioFile)} />}
      
      {scenes.map((scene) => {
        const startFrame = Math.round(scene.startInSeconds * fps);
        const durationInFrames = Math.round(scene.durationInSeconds * fps);
        const SceneComponent = scene.component;
        
        return (
          <Sequence
            key={scene.id}
            from={startFrame}
            durationInFrames={durationInFrames}
          >
            <SceneComponent />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};