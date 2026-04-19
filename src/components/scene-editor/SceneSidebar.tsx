'use client';

import React from 'react';
import type { 
  EditableScenePlan, 
  SceneContext,
  AIPrompt 
} from '../../types/scene-editor';
import { ScriptEditor } from './ScriptEditor';
import { BlockComposer } from './BlockComposer';
import { DesignEditor } from './DesignEditor';
import { TransitionPicker } from './TransitionPicker';
import { getDynamicPrompts } from '../../planner/promptGenerator';
import { ENERGY_COLORS } from '../../types/scene-editor';

interface SceneSidebarProps {
  scene: EditableScenePlan;
  sceneContext: SceneContext | null;
  activeTab: 'script' | 'components' | 'design';
  onTabChange: (tab: 'script' | 'components' | 'design') => void;
  onChange: (updates: Partial<EditableScenePlan>) => void;
  onAIReplan: (visualPrompt: string, audioPrompt: string) => void;
  onClose: () => void;
  isGenerating: boolean;
}

export const SceneSidebar: React.FC<SceneSidebarProps> = ({
  scene,
  sceneContext,
  activeTab,
  onTabChange,
  onChange,
  onAIReplan,
  onClose,
  isGenerating,
}) => {
  const [showTransitionIn, setShowTransitionIn] = React.useState(false);
  const [showTransitionOut, setShowTransitionOut] = React.useState(false);

  const aiPrompts = React.useMemo(
    () => getDynamicPrompts(scene, sceneContext || {}),
    [scene, sceneContext]
  );

  const handleFieldChange = (field: string, value: unknown) => {
    onChange({ [field]: value });
  };

  const handleDurationChange = (delta: number) => {
    const newDuration = Math.max(1, scene.duration + delta);
    const durationDiff = newDuration - scene.duration;
    onChange({
      duration: newDuration,
      end_time: scene.end_time + durationDiff,
    });
  };

  const handleEnergyChange = (newEnergy: number) => {
    onChange({ energy: Math.max(1, Math.min(10, newEnergy)) });
  };

  return (
    <div className="scene-sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <div className="header-info">
          <h3>Scene {scene.scene_id.split('_').pop() || scene.scene_id}</h3>
          <span className="narrative-job">{scene.narrative_job}</span>
        </div>
        <button className="close-btn" onClick={onClose}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Tabs */}
      <div className="sidebar-tabs">
        <button
          className={activeTab === 'script' ? 'active' : ''}
          onClick={() => onTabChange('script')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14,2 14,8 20,8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10,9 9,9 8,9" />
          </svg>
          Script
        </button>
        <button
          className={activeTab === 'components' ? 'active' : ''}
          onClick={() => onTabChange('components')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7" />
            <rect x="14" y="3" width="7" height="7" />
            <rect x="14" y="14" width="7" height="7" />
            <rect x="3" y="14" width="7" height="7" />
          </svg>
          Components
          <span className="tab-badge">{scene.blocks.length}</span>
        </button>
        <button
          className={activeTab === 'design' ? 'active' : ''}
          onClick={() => onTabChange('design')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="5" />
            <line x1="12" y1="1" x2="12" y2="3" />
            <line x1="12" y1="21" x2="12" y2="23" />
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
            <line x1="1" y1="12" x2="3" y2="12" />
            <line x1="21" y1="12" x2="23" y2="12" />
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
          </svg>
          Design
        </button>
      </div>

      {/* Tab Content */}
      <div className="sidebar-content">
        {activeTab === 'script' && (
          <ScriptEditor
            scene={scene}
            aiPrompts={aiPrompts}
            onChange={onChange}
            onAIReplan={onAIReplan}
            isGenerating={isGenerating}
          />
        )}
        {activeTab === 'components' && (
          <BlockComposer
            scene={scene}
            onChange={onChange}
          />
        )}
        {activeTab === 'design' && (
          <DesignEditor
            scene={scene}
            onChange={onChange}
          />
        )}
      </div>

      {/* Quick Stats Footer */}
      <div className="sidebar-footer">
        <div className="quick-stat">
          <span className="stat-label">Duration</span>
          <div className="duration-control">
            <button onClick={() => handleDurationChange(-1)}>-</button>
            <span>{scene.duration}s</span>
            <button onClick={() => handleDurationChange(1)}>+</button>
          </div>
        </div>
        <div className="quick-stat">
          <span className="stat-label">Energy</span>
          <div className="energy-control">
            <button onClick={() => handleEnergyChange(scene.energy - 1)}>-</button>
            <div 
              className="energy-dot" 
              style={{ backgroundColor: ENERGY_COLORS[scene.energy as keyof typeof ENERGY_COLORS] }}
            />
            <span>{scene.energy}</span>
            <button onClick={() => handleEnergyChange(scene.energy + 1)}>+</button>
          </div>
        </div>
        <div className="quick-stat">
          <span className="stat-label">Transitions</span>
          <div className="transition-control">
            <button onClick={() => setShowTransitionIn(!showTransitionIn)}>
              In: {scene.transition_in?.type || 'fade'}
            </button>
            <button onClick={() => setShowTransitionOut(!showTransitionOut)}>
              Out: {scene.transition_out?.type || 'cut'}
            </button>
          </div>
        </div>
      </div>

      {/* Transition Pickers */}
      {showTransitionIn && (
        <div className="transition-picker-overlay">
          <TransitionPicker
            value={scene.transition_in?.type || 'fade'}
            onChange={(type) => {
              onChange({
                transition_in: {
                  type,
                  duration_ms: scene.transition_in?.duration_ms || 500,
                  energy_impact: scene.transition_in?.energy_impact || 0,
                  reason: '',
                },
              });
              setShowTransitionIn(false);
            }}
            onClose={() => setShowTransitionIn(false)}
          />
        </div>
      )}

      {showTransitionOut && (
        <div className="transition-picker-overlay">
          <TransitionPicker
            value={scene.transition_out?.type || 'cut'}
            onChange={(type) => {
              onChange({
                transition_out: {
                  type,
                  duration_ms: scene.transition_out?.duration_ms || 500,
                  energy_impact: scene.transition_out?.energy_impact || 0,
                  reason: '',
                },
              });
              setShowTransitionOut(false);
            }}
            onClose={() => setShowTransitionOut(false)}
          />
        </div>
      )}

      <style jsx>{`
        .scene-sidebar {
          position: relative;
          width: 400px;
          display: flex;
          flex-direction: column;
          background: #141418;
          border-left: 1px solid rgba(255, 255, 255, 0.08);
        }

        .sidebar-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding: 16px 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .header-info h3 {
          margin: 0 0 4px 0;
          font-size: 16px;
          font-weight: 600;
        }

        .narrative-job {
          font-size: 12px;
          color: #8e8e93;
          text-transform: capitalize;
        }

        .close-btn {
          background: none;
          border: none;
          color: #8e8e93;
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
          transition: all 0.2s;
        }

        .close-btn:hover {
          color: #fafafa;
          background: rgba(255, 255, 255, 0.1);
        }

        .sidebar-tabs {
          display: flex;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .sidebar-tabs button {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 12px;
          background: none;
          border: none;
          color: #8e8e93;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
        }

        .sidebar-tabs button:hover {
          color: #fafafa;
          background: rgba(255, 255, 255, 0.03);
        }

        .sidebar-tabs button.active {
          color: #3b82f6;
        }

        .sidebar-tabs button.active::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 2px;
          background: #3b82f6;
        }

        .tab-badge {
          background: rgba(255, 255, 255, 0.1);
          padding: 2px 6px;
          border-radius: 10px;
          font-size: 11px;
        }

        .sidebar-content {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
        }

        .sidebar-footer {
          padding: 16px 20px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          gap: 16px;
        }

        .quick-stat {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .stat-label {
          font-size: 10px;
          color: #8e8e93;
          text-transform: uppercase;
        }

        .duration-control,
        .energy-control {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .duration-control button,
        .energy-control button {
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 4px;
          color: #fafafa;
          cursor: pointer;
          font-size: 14px;
        }

        .duration-control button:hover,
        .energy-control button:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .duration-control span,
        .energy-control span {
          font-size: 14px;
          font-weight: 600;
          min-width: 30px;
          text-align: center;
        }

        .energy-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }

        .transition-control {
          display: flex;
          gap: 4px;
        }

        .transition-control button {
          padding: 4px 8px;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 4px;
          color: #a1a1aa;
          font-size: 10px;
          cursor: pointer;
        }

        .transition-control button:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #fafafa;
        }

        .transition-picker-overlay {
          position: absolute;
          top: 60px;
          right: 20px;
          z-index: 100;
        }
      `}</style>
    </div>
  );
};
