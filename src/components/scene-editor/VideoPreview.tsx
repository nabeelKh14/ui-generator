'use client';

import React, { useRef, useState, useMemo, useCallback } from 'react';
import { Player, PlayerRef } from '@remotion/player';
import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
} from 'remotion';
import type { TranscriptWord } from '../../types/scene-editor';

interface BlockItem {
  block_id: string;
  type: string;
  data?: Record<string, unknown>;
}

interface SceneData {
  scene_id: string;
  start_time: number;
  end_time: number;
  duration: number;
  narrative_job: string;
  visual_prompt?: string;
  blocks?: BlockItem[];
}

interface SpecData {
  scenes: SceneData[];
}

interface VideoPreviewProps {
  mode: 'full' | 'scene';
  audioFile: string;
  selectedSceneId: string | null;
  spec: SpecData;
  transcript: TranscriptWord[];
}

interface BlockData {
  value?: string | number;
  label?: string;
  text?: string;
  values?: number[];
  labels?: string[];
  title?: string;
  description?: string;
  [key: string]: unknown;
}

const SceneComponent: React.FC<{ scene: SceneData; fps: number }> = ({ scene, fps }) => {
  const frame = useCurrentFrame();
  const { fps: configFps } = useVideoConfig();
  const actualFps = fps || configFps;
  const progress = spring({ fps: actualFps, frame, config: { damping: 20, stiffness: 60 } });
  const scale = interpolate(progress, [0, 1], [0.9, 1]);
  const opacity = interpolate(progress, [0, 1], [0, 1]);
  const yOffset = interpolate(progress, [0, 1], [30, 0]);

  const renderDefaultScene = () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        gap: '16px',
      }}
    >
      <div
        style={{
          fontSize: '64px',
          fontWeight: 800,
          color: '#111827',
          fontFamily: 'Inter Tight, system-ui, sans-serif',
          textAlign: 'center',
          opacity,
          transform: `scale(${scale}) translateY(${yOffset}px)`,
          lineHeight: 1.1,
          maxWidth: '80%',
        }}
      >
        {scene.visual_prompt || 'Scene ' + scene.scene_id.split('_').pop()}
      </div>
      <div
        style={{
          fontSize: '18px',
          color: '#6b7280',
          fontFamily: 'Inter, system-ui, sans-serif',
          opacity: opacity * 0.7,
          textTransform: 'capitalize',
        }}
      >
        {scene.narrative_job}
      </div>
    </div>
  );

  const renderBlock = (block: BlockItem, index: number) => {
    const blockData: BlockData = (block.data || {}) as BlockData;
    const blockProgress = spring({
      fps: actualFps,
      frame: Math.max(0, frame - index * 5),
      config: { damping: 15, stiffness: 100 },
    });
    const blockOpacity = interpolate(blockProgress, [0, 1], [0, 1]);
    const blockY = interpolate(blockProgress, [0, 1], [50, 0]);

    const renderContent = () => {
      switch (block.type) {
        case 'counter_number':
        case 'stat_burst':
          return (
            <div style={{ textAlign: 'center' }}>
              <div
                style={{
                  fontSize: '80px',
                  fontWeight: 900,
                  color: '#111827',
                  fontFamily: 'Inter Tight, system-ui, sans-serif',
                  textShadow: '0 0 30px rgba(24, 160, 251, 0.3)',
                }}
              >
                {blockData.value || '0'}
              </div>
              {blockData.label && (
                <div
                  style={{
                    fontSize: '24px',
                    color: '#6b7280',
                    fontFamily: 'Inter, system-ui, sans-serif',
                    fontWeight: 500,
                  }}
                >
                  {String(blockData.label)}
                </div>
              )}
            </div>
          );

        case 'chart_bar': {
          const values = blockData.values || [40, 60, 80, 55, 70];
          const labels = blockData.labels || ['Q1', 'Q2', 'Q3', 'Q4', 'Q5'];
          const maxValue = Math.max(...values, 1);

          return (
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '24px', height: '300px' }}>
              {values.map((val, i) => {
                const barProgress = spring({
                  fps: actualFps,
                  frame: Math.max(0, frame - i * 8),
                  config: { damping: 12, stiffness: 80 },
                });
                const heightPct = interpolate(barProgress, [0, 1], [0, (val / maxValue) * 100]);

                return (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '12px',
                      flex: 1,
                    }}
                  >
                    <div
                      style={{
                        fontSize: '20px',
                        fontWeight: 700,
                        color: '#111827',
                        opacity: barProgress,
                      }}
                    >
                      {val}%
                    </div>
                    <div
                      style={{
                        width: '100%',
                        height: `${heightPct}%`,
                        background: `linear-gradient(180deg, #18A0FB 0%, #A259FF 100%)`,
                        borderRadius: '12px 12px 0 0',
                        boxShadow: 'inset 0 4px 12px rgba(255,255,255,0.3)',
                        minHeight: '4px',
                      }}
                    />
                    <div
                      style={{
                        fontSize: '16px',
                        color: '#6b7280',
                        fontWeight: 600,
                      }}
                    >
                      {labels[i]}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        }

        case 'staggered_text':
        case 'kinetic_typography': {
          const text = String(blockData.text || 'Text content');
          return (
            <div style={{ textAlign: 'center', maxWidth: '800px' }}>
              {text.split(' ').map((word, i) => {
                const wordProgress = spring({
                  fps: actualFps,
                  frame: Math.max(0, frame - i * 3),
                  config: { damping: 12, stiffness: 200 },
                });
                const wordOpacity = interpolate(wordProgress, [0, 1], [0, 1]);
                const wordY = interpolate(wordProgress, [0, 1], [20, 0]);

                return (
                  <span
                    key={i}
                    style={{
                      display: 'inline-block',
                      marginRight: '0.3em',
                      opacity: wordOpacity,
                      transform: `translateY(${wordY}px)`,
                      color: '#111827',
                      fontFamily: 'Inter Tight, system-ui, sans-serif',
                      fontSize: '36px',
                      fontWeight: 700,
                    }}
                  >
                    {word}
                  </span>
                );
              })}
            </div>
          );
        }

        case 'chart_line': {
          const values = blockData.values || [10, 25, 40, 35, 50, 45, 60];
          const labels = blockData.labels || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
          const maxValue = Math.max(...values, 1);
          const points = values.map((val, i) => {
            const x = (i / (values.length - 1)) * 100;
            const y = 100 - (val / maxValue) * 100;
            return { x, y, val };
          });
          
          const lineProgress = spring({
            fps: actualFps,
            frame,
            config: { damping: 15, stiffness: 60 },
          });
          
          return (
            <div style={{ position: 'relative', width: '100%', height: '300px' }}>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ width: '100%', height: '100%' }}>
                <defs>
                  <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#18A0FB" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#18A0FB" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <polyline
                  fill="none"
                  stroke="#18A0FB"
                  strokeWidth="2"
                  points={points.map(p => `${p.x},${100 - interpolate(lineProgress, [0, 1], [100, p.y])}`).join(' ')}
                  vectorEffect="non-scaling-stroke"
                />
                {points.map((p, i) => {
                  const dotProgress = spring({
                    fps: actualFps,
                    frame: Math.max(0, frame - i * 5),
                    config: { damping: 15, stiffness: 100 },
                  });
                  const dotOpacity = interpolate(dotProgress, [0, 1], [0, 1]);
                  return (
                    <circle
                      key={i}
                      cx={p.x}
                      cy={interpolate(lineProgress, [0, 1], [100, p.y])}
                      r="2"
                      fill="#18A0FB"
                      opacity={dotOpacity}
                    />
                  );
                })}
              </svg>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px' }}>
                {labels.map((label, i) => (
                  <div key={i} style={{ fontSize: '12px', color: '#6b7280', fontWeight: 600 }}>{label}</div>
                ))}
              </div>
            </div>
          );
        }

        case 'chart_pie': {
          const values = blockData.values || [35, 25, 20, 15, 5];
          const labels = blockData.labels || ['Segment A', 'Segment B', 'Segment C', 'Segment D', 'Segment E'];
          const total = values.reduce((a, b) => a + b, 0);
          const colors = ['#18A0FB', '#A259FF', '#F6C543', '#30D158', '#FF6961'];
          
          let cumulative = 0;
          const segments = values.map((val, i) => {
            const startAngle = (cumulative / total) * 360;
            cumulative += val;
            const endAngle = (cumulative / total) * 360;
            return { startAngle, endAngle, color: colors[i % colors.length], label: labels[i] };
          });
          
          const pieProgress = spring({
            fps: actualFps,
            frame,
            config: { damping: 15, stiffness: 60 },
          });
          
          return (
            <div style={{ display: 'flex', gap: '40px', alignItems: 'center', opacity: pieProgress }}>
              <svg viewBox="-50 -50 100 100" style={{ width: '200px', height: '200px' }}>
                {segments.map((seg, i) => {
                  const segProgress = spring({
                    fps: actualFps,
                    frame: Math.max(0, frame - i * 10),
                    config: { damping: 15, stiffness: 80 },
                  });
                  const start = interpolate(segProgress, [0, 1], [0, seg.startAngle]);
                  const end = interpolate(segProgress, [0, 1], [0, seg.endAngle]);
                  const largeArc = end - start > 180 ? 1 : 0;
                  const startRad = (start - 90) * (Math.PI / 180);
                  const endRad = (end - 90) * (Math.PI / 180);
                  const x1 = 40 * Math.cos(startRad);
                  const y1 = 40 * Math.sin(startRad);
                  const x2 = 40 * Math.cos(endRad);
                  const y2 = 40 * Math.sin(endRad);
                  
                  return (
                    <path
                      key={i}
                      d={`M 0 0 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`}
                      fill={seg.color}
                      opacity={segProgress}
                    />
                  );
                })}
              </svg>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {segments.map((seg, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{ width: '12px', height: '12px', background: seg.color, borderRadius: '3px' }} />
                    <span style={{ fontSize: '14px', color: '#6b7280' }}>{seg.label}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        }

        case 'metric_card': {
          const value = String(blockData.value || '0%');
          const label = String(blockData.label || 'Metric');
          const trend = blockData.trend as 'up' | 'down' | 'neutral' | undefined;
          
          const cardProgress = spring({
            fps: actualFps,
            frame,
            config: { damping: 15, stiffness: 80 },
          });
          const cardScale = interpolate(cardProgress, [0, 1], [0.9, 1]);
          const cardOpacity = interpolate(cardProgress, [0, 1], [0, 1]);
          
          return (
            <div
              style={{
                transform: `scale(${cardScale})`,
                opacity: cardOpacity,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '16px',
                padding: '48px',
                background: 'rgba(255, 255, 255, 0.9)',
                borderRadius: '32px',
                boxShadow: '0 12px 48px rgba(0, 0, 0, 0.1)',
              }}
            >
              <div
                style={{
                  fontSize: '72px',
                  fontWeight: 900,
                  color: '#111827',
                  fontFamily: 'Inter Tight, system-ui, sans-serif',
                }}
              >
                {value}
              </div>
              <div
                style={{
                  fontSize: '20px',
                  color: '#6b7280',
                  fontWeight: 500,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                }}
              >
                {label}
              </div>
              {trend && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '8px 16px',
                    borderRadius: '999px',
                    background: trend === 'up' ? 'rgba(48, 209, 88, 0.1)' : trend === 'down' ? 'rgba(255, 105, 97, 0.1)' : 'rgba(107, 114, 128, 0.1)',
                    color: trend === 'up' ? '#30D158' : trend === 'down' ? '#FF6961' : '#6b7280',
                    fontWeight: 600,
                  }}
                >
                  {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
                </div>
              )}
            </div>
          );
        }

        default:
          return (
            <div
              style={{
                padding: '24px',
                background: 'rgba(255, 255, 255, 0.6)',
                backdropFilter: 'blur(16px)',
                borderRadius: '24px',
                border: '1px solid rgba(255, 255, 255, 0.8)',
                boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
              }}
            >
              <div
                style={{
                  fontSize: '24px',
                  fontWeight: 600,
                  color: '#111827',
                  fontFamily: 'Inter Tight, system-ui, sans-serif',
                }}
              >
                {blockData.title || block.type}
              </div>
              {blockData.description && (
                <div
                  style={{
                    fontSize: '16px',
                    color: '#6b7280',
                    fontFamily: 'Inter, system-ui, sans-serif',
                    marginTop: '8px',
                  }}
                >
                  {String(blockData.description)}
                </div>
              )}
            </div>
          );
      }
    };

    return (
      <div
        key={block.block_id || index}
        style={{
          opacity: blockOpacity,
          transform: `translateY(${blockY}px)`,
        }}
      >
        {renderContent()}
      </div>
    );
  };

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          backgroundImage: `radial-gradient(#6b7280 2px, transparent 2px)`,
          backgroundSize: '48px 48px',
          opacity: 0.15,
          filter: 'blur(1px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: '150%',
          height: '150%',
          top: '-25%',
          left: '-25%',
          background: 'radial-gradient(circle at 50% 50%, rgba(24, 160, 251, 0.1) 0%, transparent 50%)',
          filter: 'blur(60px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '32px',
          left: '32px',
          display: 'flex',
          gap: '12px',
        }}
      >
        <div
          style={{
            padding: '8px 16px',
            background: 'rgba(24, 160, 251, 0.15)',
            color: '#18A0FB',
            borderRadius: '999px',
            fontSize: '14px',
            fontWeight: 600,
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          Scene {scene.scene_id.split('_').pop() || scene.scene_id}
        </div>
        <div
          style={{
            padding: '8px 16px',
            background: 'rgba(0, 0, 0, 0.05)',
            color: '#6b7280',
            borderRadius: '999px',
            fontSize: '14px',
            fontWeight: 500,
            fontFamily: 'Inter, system-ui, sans-serif',
            textTransform: 'capitalize',
          }}
        >
          {scene.narrative_job}
        </div>
      </div>
      <div
        style={{
          opacity,
          transform: `scale(${scale}) translateY(${yOffset}px)`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '24px',
        }}
      >
        {scene.blocks && scene.blocks.length > 0
          ? scene.blocks.map((block, index) => renderBlock(block as BlockItem, index))
          : renderDefaultScene()}
      </div>
    </AbsoluteFill>
  );
};

const Background: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#f8f9fa' }}>
      <div
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          backgroundImage: `radial-gradient(#6b7280 2px, transparent 2px)`,
          backgroundSize: '48px 48px',
          opacity: 0.15,
          filter: 'blur(1px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: '150%',
          height: '150%',
          top: '-25%',
          left: '-25%',
          background: 'radial-gradient(circle at 50% 50%, rgba(24, 160, 251, 0.1) 0%, transparent 50%)',
          filter: 'blur(60px)',
        }}
      />
    </AbsoluteFill>
  );
};

const Subtitles: React.FC<{ transcript: TranscriptWord[]; fps: number }> = ({ transcript, fps }) => {
  const frame = useCurrentFrame();
  const currentTime = frame / fps;

  const activeWord = useMemo(() => {
    return transcript.find((t) => currentTime >= t.start && currentTime <= t.end);
  }, [currentTime, transcript]);

  if (!activeWord) return null;

  const wordProgress = spring({
    fps,
    frame: frame,
    config: { damping: 12, stiffness: 200 },
  });

  const scale = interpolate(wordProgress, [0, 1], [0.8, 1]);
  const opacity = interpolate(wordProgress, [0, 1], [0, 1]);

  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: '80px' }}>
      <div
        style={{
          background: 'rgba(17, 24, 39, 0.85)',
          backdropFilter: 'blur(8px)',
          padding: '16px 32px',
          borderRadius: '999px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
          transform: `scale(${scale})`,
          opacity,
          border: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        <span
          style={{
            fontFamily: 'Inter Tight, system-ui, sans-serif',
            fontSize: '42px',
            fontWeight: 700,
            color: '#ffffff',
            letterSpacing: '-0.02em',
          }}
        >
          {activeWord.text}
        </span>
      </div>
    </AbsoluteFill>
  );
};

const GeneratedPreview: React.FC<{
  spec: SpecData;
  transcript: TranscriptWord[];
  fps: number;
  startFrame: number;
}> = ({ spec, transcript, fps, startFrame }) => {
  const scenes = useMemo(() => {
    return spec.scenes.map((scene) => ({
      id: scene.scene_id,
      from: scene.start_time * fps,
      duration: scene.duration * fps,
      component: <SceneComponent scene={scene} fps={fps} />,
    }));
  }, [spec.scenes, fps]);

  const adjustedTranscript = useMemo(() => {
    return transcript.map((word) => ({
      ...word,
      start: word.start - startFrame / fps,
      end: word.end - startFrame / fps,
    })).filter((word) => word.start >= 0);
  }, [transcript, startFrame, fps]);

  return (
    <AbsoluteFill>
      <Background />
      {scenes.map((scene) => (
        <Sequence key={scene.id} from={scene.from} durationInFrames={scene.duration}>
          {scene.component}
        </Sequence>
      ))}
      {adjustedTranscript.length > 0 && <Subtitles transcript={adjustedTranscript} fps={fps} />}
    </AbsoluteFill>
  );
};

export const VideoPreview: React.FC<VideoPreviewProps> = ({
  mode,
  selectedSceneId,
  spec,
  transcript,
}) => {
  const playerRef = useRef<PlayerRef>(null);
  const [currentFrame, setCurrentFrame] = useState(0);
  const fps = 30;

  const totalDuration = useMemo(() => {
    if (spec.scenes.length === 0) return 10 * fps;
    return spec.scenes[spec.scenes.length - 1].end_time * fps;
  }, [spec.scenes, fps]);

  const selectedScene = useMemo(() => {
    if (!selectedSceneId) return null;
    return spec.scenes.find((s) => s.scene_id === selectedSceneId) || null;
  }, [selectedSceneId, spec.scenes]);

  const startFrame = useMemo(() => {
    if (mode === 'scene' && selectedScene) {
      return selectedScene.start_time * fps;
    }
    return 0;
  }, [mode, selectedScene, fps]);

  const durationInFrames = useMemo(() => {
    if (mode === 'scene' && selectedScene) {
      return selectedScene.duration * fps;
    }
    return totalDuration;
  }, [mode, selectedScene, totalDuration, fps]);

  const handleScrubberClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!playerRef.current) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const percent = Math.max(0, Math.min(1, x / rect.width));
      const frame = Math.floor(percent * durationInFrames);
      playerRef.current.seekTo(frame);
      setCurrentFrame(frame);
    },
    [durationInFrames]
  );

  const formatTime = (frame: number) => {
    const seconds = frame / fps;
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getCurrentSceneId = (): string | null => {
    const time = currentFrame / fps + startFrame / fps;
    for (const scene of spec.scenes) {
      if (time >= scene.start_time && time < scene.end_time) {
        return scene.scene_id;
      }
    }
    return null;
  };

  const currentSceneId = getCurrentSceneId();

  const handleFrameUpdate = useCallback((frame: number) => {
    setCurrentFrame(frame);
  }, []);

  return (
    <div className="video-preview">
      <div className="preview-viewport">
        {spec.scenes.length > 0 ? (
          <div className="player-wrapper">
            <Player
              ref={playerRef}
              component={GeneratedPreview}
              inputProps={{ spec, transcript, fps, startFrame }}
              durationInFrames={durationInFrames}
              fps={fps}
              compositionWidth={1920}
              compositionHeight={1080}
              style={{
                width: '100%',
                height: '100%',
              }}
              controls
              loop={false}
              clickToPlay
            />
          </div>
        ) : (
          <div className="no-scenes">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
              <line x1="7" y1="2" x2="7" y2="22" />
              <line x1="17" y1="2" x2="17" y2="22" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <line x1="2" y1="7" x2="7" y2="7" />
              <line x1="2" y1="17" x2="7" y2="17" />
              <line x1="17" y1="17" x2="22" y2="17" />
              <line x1="17" y1="7" x2="22" y2="7" />
            </svg>
            <p>No scenes to preview</p>
          </div>
        )}

        {currentSceneId && (
          <div className="scene-overlay">
            <div className="scene-badge">
              <span className="scene-number">
                Scene {currentSceneId.split('_').pop() || currentSceneId}
              </span>
              {selectedSceneId === currentSceneId && selectedScene && (
                <span className="scene-type">{selectedScene.narrative_job}</span>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="preview-controls">
        <div className="controls-left">
          <div className="time-display">
            <span className="current-time">{formatTime(currentFrame)}</span>
            <span className="separator">/</span>
            <span className="total-time">{formatTime(durationInFrames)}</span>
          </div>
        </div>

        <div className="controls-center">
          <div className="timeline-scrubber" onClick={handleScrubberClick}>
            {spec.scenes.map((scene) => {
              const sceneStartTime = scene.start_time * fps - startFrame;
              const sceneEndTime = scene.end_time * fps - startFrame;
              const startPercent = (sceneStartTime / durationInFrames) * 100;
              const widthPercent = ((sceneEndTime - sceneStartTime) / durationInFrames) * 100;
              const clampedStart = Math.max(0, startPercent);
              const clampedWidth = Math.max(0, Math.min(100 - clampedStart, widthPercent));
              const isActive = currentFrame >= sceneStartTime && currentFrame < sceneEndTime;

              return (
                <div
                  key={scene.scene_id}
                  className={`scrubber-segment ${isActive ? 'active' : ''} ${selectedSceneId === scene.scene_id ? 'selected' : ''}`}
                  style={{
                    left: `${clampedStart}%`,
                    width: `${clampedWidth}%`,
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (playerRef.current) {
                      playerRef.current.seekTo(sceneStartTime);
                      setCurrentFrame(sceneStartTime);
                    }
                  }}
                />
              );
            })}
            <div
              className="scrubber-progress"
              style={{ width: `${(currentFrame / durationInFrames) * 100}%` }}
            />
          </div>
        </div>

        <div className="controls-right">
          {mode === 'scene' && selectedScene && (
            <div className="scene-info-badge">
              <span className="badge-label">Scene Mode</span>
              <span className="badge-value">{selectedScene.duration}s</span>
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .video-preview {
          display: flex;
          flex-direction: column;
          height: 100%;
          background: #0c0c0f;
        }

        .preview-viewport {
          flex: 1;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #000;
          overflow: hidden;
        }

        .player-wrapper {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .player-wrapper :global(.remotion-player) {
          max-width: 100%;
          max-height: 100%;
        }

        .no-scenes {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          color: #52525b;
        }

        .no-scenes p {
          margin: 0;
          font-size: 14px;
        }

        .scene-overlay {
          position: absolute;
          top: 16px;
          left: 16px;
        }

        .scene-badge {
          display: flex;
          gap: 8px;
          padding: 8px 12px;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(8px);
          border-radius: 8px;
        }

        .scene-number {
          font-weight: 600;
          color: #3b82f6;
        }

        .scene-type {
          color: #a1a1aa;
          text-transform: capitalize;
        }

        .preview-controls {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 12px 16px;
          background: #141418;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
        }

        .controls-left,
        .controls-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .controls-center {
          flex: 1;
        }

        .time-display {
          display: flex;
          gap: 4px;
          font-size: 13px;
          font-family: 'Monaco', 'Menlo', monospace;
        }

        .current-time {
          color: #fafafa;
        }

        .separator {
          color: #52525b;
        }

        .total-time {
          color: #8e8e93;
        }

        .timeline-scrubber {
          position: relative;
          height: 24px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 4px;
          cursor: pointer;
        }

        .scrubber-segment {
          position: absolute;
          top: 0;
          height: 100%;
          background: rgba(255, 255, 255, 0.05);
          border-right: 1px solid rgba(255, 255, 255, 0.1);
          transition: background 0.2s;
        }

        .scrubber-segment:hover {
          background: rgba(59, 130, 246, 0.2);
        }

        .scrubber-segment.active {
          background: rgba(59, 130, 246, 0.15);
        }

        .scrubber-segment.selected {
          background: rgba(59, 130, 246, 0.25);
          border: 1px solid #3b82f6;
        }

        .scrubber-progress {
          position: absolute;
          top: 0;
          left: 0;
          height: 100%;
          background: rgba(59, 130, 246, 0.5);
          pointer-events: none;
        }

        .scene-info-badge {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 2px;
        }

        .badge-label {
          font-size: 10px;
          color: #8e8e93;
          text-transform: uppercase;
        }

        .badge-value {
          font-size: 14px;
          font-weight: 600;
          color: #3b82f6;
        }
      `}</style>
    </div>
  );
};
