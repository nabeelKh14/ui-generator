'use client';

import React from 'react';
import type { EditableScenePlan } from '../../types/scene-editor';
import { NARRATIVE_JOB_NAMES, ENERGY_COLORS } from '../../types/scene-editor';

interface SceneCardProps {
  scene: EditableScenePlan;
  isSelected: boolean;
  onClick: () => void;
}

export const SceneCard: React.FC<SceneCardProps> = ({
  scene,
  isSelected,
  onClick,
}) => {
  const energyColor = ENERGY_COLORS[scene.energy as keyof typeof ENERGY_COLORS];
  const jobName = NARRATIVE_JOB_NAMES[scene.narrative_job as keyof typeof NARRATIVE_JOB_NAMES] || scene.narrative_job;

  return (
    <div
      className={`scene-card ${isSelected ? 'selected' : ''} ${scene.is_modified ? 'modified' : ''}`}
      onClick={onClick}
    >
      <div className="scene-card-header">
        <span className="scene-number">
          S{scene.scene_id.split('_').pop() || scene.scene_id.replace(/\D/g, '')}
        </span>
        <span className="scene-time">
          {formatTime(scene.start_time)} - {formatTime(scene.end_time)}
        </span>
        {scene.is_modified && <span className="modified-dot" title="Modified" />}
      </div>

      <div className="scene-card-body">
        <span className="narrative-job">{jobName}</span>
        <p className="visual-summary">
          {truncate(scene.visual_summary || scene.visual_prompt || '', 60)}
        </p>
      </div>

      <div className="scene-card-footer">
        <div className="energy-bar">
          <span className="energy-label">Energy</span>
          <div className="energy-track">
            <div
              className="energy-fill"
              style={{
                width: `${scene.energy * 10}%`,
                backgroundColor: energyColor,
              }}
            />
          </div>
          <span className="energy-value">{scene.energy}</span>
        </div>

        <div className="block-count" title="Visual components">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7" />
            <rect x="14" y="3" width="7" height="7" />
            <rect x="14" y="14" width="7" height="7" />
            <rect x="3" y="14" width="7" height="7" />
          </svg>
          <span>{scene.blocks.length}</span>
        </div>
      </div>

      <div className="transition-indicators">
        <div className="transition-in" title={`Transition In: ${scene.transition_in?.type || 'fade'}`}>
          {getTransitionIcon(scene.transition_in?.type || 'fade')}
        </div>
        <div className="transition-out" title={`Transition Out: ${scene.transition_out?.type || 'cut'}`}>
          {getTransitionIcon(scene.transition_out?.type || 'cut')}
        </div>
      </div>

      <style jsx>{`
        .scene-card {
          position: relative;
          width: 200px;
          padding: 12px;
          background: #141418;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .scene-card:hover {
          background: #1a1a1f;
          border-color: rgba(255, 255, 255, 0.15);
          transform: translateY(-2px);
        }

        .scene-card.selected {
          border-color: #3b82f6;
          background: rgba(59, 130, 246, 0.1);
        }

        .scene-card.modified {
          border-color: #f59e0b;
        }

        .scene-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }

        .scene-number {
          font-weight: 700;
          font-size: 12px;
          color: #3b82f6;
        }

        .scene-time {
          font-size: 10px;
          color: #8e8e93;
        }

        .modified-dot {
          width: 6px;
          height: 6px;
          background: #f59e0b;
          border-radius: 50%;
        }

        .scene-card-body {
          margin-bottom: 10px;
        }

        .narrative-job {
          display: inline-block;
          font-size: 10px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          color: #a1a1aa;
          background: rgba(255, 255, 255, 0.05);
          padding: 2px 6px;
          border-radius: 4px;
          margin-bottom: 6px;
        }

        .visual-summary {
          font-size: 12px;
          color: #71717a;
          line-height: 1.4;
          margin: 0;
        }

        .scene-card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .energy-bar {
          display: flex;
          align-items: center;
          gap: 6px;
          flex: 1;
        }

        .energy-label {
          font-size: 10px;
          color: #8e8e93;
        }

        .energy-track {
          flex: 1;
          height: 4px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 2px;
          overflow: hidden;
        }

        .energy-fill {
          height: 100%;
          border-radius: 2px;
          transition: width 0.3s;
        }

        .energy-value {
          font-size: 10px;
          font-weight: 600;
          color: #71717a;
          min-width: 16px;
          text-align: right;
        }

        .block-count {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          color: #8e8e93;
        }

        .transition-indicators {
          position: absolute;
          top: 50%;
          left: -1px;
          right: -1px;
          transform: translateY(-50%);
          display: flex;
          justify-content: space-between;
          pointer-events: none;
          opacity: 0;
          transition: opacity 0.2s;
        }

        .scene-card:hover .transition-indicators {
          opacity: 1;
        }

        .transition-in,
        .transition-out {
          width: 12px;
          height: 24px;
          background: rgba(59, 130, 246, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 8px;
        }

        .transition-in {
          border-radius: 4px 0 0 4px;
        }

        .transition-out {
          border-radius: 0 4px 4px 0;
        }
      `}</style>
    </div>
  );
};

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + '...';
}

function getTransitionIcon(type: string): string {
  switch (type) {
    case 'fade':
    case 'fade_from_black':
    case 'fade_to_black':
      return '◐';
    case 'wipe_right':
      return '→';
    case 'wipe_left':
      return '←';
    case 'wipe_up':
      return '↑';
    case 'wipe_down':
      return '↓';
    case 'zoom_in':
    case 'zoom_out':
      return '⊙';
    case 'glitch':
      return '⚡';
    case 'cut':
      return '✂';
    case 'push':
      return '⇉';
    default:
      return '○';
  }
}
