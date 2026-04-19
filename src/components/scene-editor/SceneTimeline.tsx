'use client';

import React from 'react';
import type { SceneSequence, EditableScenePlan } from '../../types/scene-editor';
import { SceneCard } from './SceneCard';

interface SceneTimelineProps {
  sequences: SceneSequence[];
  scenes: EditableScenePlan[];
  selectedSceneId: string | null;
  onSceneSelect: (sceneId: string) => void;
  previewMode: 'full' | 'scene';
  onPreviewModeChange: (mode: 'full' | 'scene') => void;
}

export const SceneTimeline: React.FC<SceneTimelineProps> = ({
  sequences,
  scenes,
  selectedSceneId,
  onSceneSelect,
  previewMode,
  onPreviewModeChange,
}) => {
  const totalDuration = scenes.length > 0 
    ? scenes[scenes.length - 1].end_time 
    : 0;

  return (
    <div className="scene-timeline">
      {/* Mode Toggle */}
      <div className="timeline-header">
        <div className="mode-toggle">
          <button
            className={previewMode === 'full' ? 'active' : ''}
            onClick={() => onPreviewModeChange('full')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
            Full Preview
          </button>
          <button
            className={previewMode === 'scene' ? 'active' : ''}
            onClick={() => onPreviewModeChange('scene')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
              <line x1="7" y1="2" x2="7" y2="22" />
              <line x1="17" y1="2" x2="17" y2="22" />
              <line x1="2" y1="12" x2="22" y2="12" />
              <line x1="2" y1="7" x2="7" y2="7" />
              <line x1="2" y1="17" x2="7" y2="17" />
              <line x1="17" y1="17" x2="22" y2="17" />
              <line x1="17" y1="7" x2="22" y2="7" />
            </svg>
            Scene Only
          </button>
        </div>
        <div className="timeline-stats">
          <span>{scenes.length} scenes</span>
          <span>{formatDuration(totalDuration)}</span>
        </div>
      </div>

      {/* Sequences */}
      <div className="timeline-sequences">
        {sequences.length > 0 ? (
          sequences.map((seq) => (
            <div key={seq.sequence_id} className="sequence-group">
              <div className="sequence-header">
                <span className="sequence-name">{seq.name}</span>
                <span className="sequence-meta">
                  {seq.scene_ids.length} scenes • {formatDuration(seq.end_time - seq.start_time)}
                </span>
              </div>
              <div className="sequence-scenes">
                {seq.scene_ids.map((sceneId) => {
                  const scene = scenes.find(s => s.scene_id === sceneId);
                  if (!scene) return null;
                  return (
                    <SceneCard
                      key={sceneId}
                      scene={scene}
                      isSelected={sceneId === selectedSceneId}
                      onClick={() => onSceneSelect(sceneId)}
                    />
                  );
                })}
              </div>
            </div>
          ))
        ) : (
          <div className="no-sequences">
            {scenes.map((scene) => (
              <SceneCard
                key={scene.scene_id}
                scene={scene}
                isSelected={scene.scene_id === selectedSceneId}
                onClick={() => onSceneSelect(scene.scene_id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Time Ruler */}
      <div className="time-ruler">
        {Array.from({ length: Math.ceil(totalDuration) + 1 }, (_, i) => (
          <div key={i} className="ruler-mark">
            <span className="ruler-time">{formatTime(i)}</span>
            <span className="ruler-tick" />
          </div>
        ))}
      </div>

      <style jsx>{`
        .scene-timeline {
          display: flex;
          flex-direction: column;
          height: 100%;
          background: #0c0c0f;
        }

        .timeline-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          background: #141418;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .mode-toggle {
          display: flex;
          gap: 4px;
          background: rgba(0, 0, 0, 0.3);
          padding: 4px;
          border-radius: 8px;
        }

        .mode-toggle button {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          background: transparent;
          border: none;
          border-radius: 6px;
          color: #8e8e93;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .mode-toggle button:hover {
          color: #fafafa;
        }

        .mode-toggle button.active {
          background: #3b82f6;
          color: #fff;
        }

        .timeline-stats {
          display: flex;
          gap: 16px;
          color: #8e8e93;
          font-size: 13px;
        }

        .timeline-sequences {
          flex: 1;
          overflow-y: auto;
          padding: 16px;
        }

        .sequence-group {
          margin-bottom: 20px;
        }

        .sequence-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 12px;
          background: rgba(255, 255, 255, 0.03);
          border-radius: 8px;
          margin-bottom: 12px;
        }

        .sequence-name {
          font-weight: 600;
          font-size: 14px;
        }

        .sequence-meta {
          font-size: 12px;
          color: #8e8e93;
        }

        .sequence-scenes {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          padding-left: 12px;
        }

        .no-sequences {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
        }

        .time-ruler {
          display: flex;
          padding: 8px 16px;
          background: #141418;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          overflow-x: auto;
        }

        .ruler-mark {
          display: flex;
          flex-direction: column;
          align-items: center;
          min-width: 60px;
        }

        .ruler-time {
          font-size: 10px;
          color: #8e8e93;
          margin-bottom: 4px;
        }

        .ruler-tick {
          width: 1px;
          height: 8px;
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  );
};

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
