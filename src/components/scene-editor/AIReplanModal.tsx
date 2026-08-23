'use client';

import React, { useState } from 'react';
import type { EditableScenePlan, SceneContext } from '../../types/scene-editor';

interface AIReplanModalProps {
  scene: EditableScenePlan;
  sceneContext: SceneContext | null;
  onClose: () => void;
  onSubmit: (visualPrompt: string, audioPrompt: string) => void;
}

export const AIReplanModal: React.FC<AIReplanModalProps> = ({
  scene,
  sceneContext,
  onClose,
  onSubmit,
}) => {
  const [customPrompt, setCustomPrompt] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);

  const presets = [
    {
      id: 'dramatic',
      label: 'Make it more dramatic',
      icon: '💥',
      prompt: 'Enhance the visual impact with more kinetic energy, bold typography, and impactful transitions.',
    },
    {
      id: 'contrast',
      label: 'Create contrast',
      icon: '⚡',
      prompt: 'Create strong visual contrast with the previous scene using different layout or colors.',
    },
    {
      id: 'simplify',
      label: 'Simplify',
      icon: '✨',
      prompt: 'Reduce visual complexity and focus on the most impactful elements.',
    },
    {
      id: 'data_focus',
      label: 'Focus on data',
      icon: '📊',
      prompt: 'Emphasize the data visualization elements with chart animations.',
    },
    {
      id: 'storytelling',
      label: 'Enhance storytelling',
      icon: '📖',
      prompt: 'Add more narrative elements and step-by-step breakdowns.',
    },
  ];

  const handleSubmit = () => {
    const visualPrompt = selectedPreset
      ? presets.find(p => p.id === selectedPreset)?.prompt || ''
      : '';
    const fullPrompt = [visualPrompt, customPrompt].filter(Boolean).join(' ');
    
    onSubmit(
      fullPrompt || scene.visual_prompt || '',
      scene.audio_prompt || ''
    );
  };

  return (
    <div className="modal-overlay">
      <div className="replan-modal">
        <div className="modal-header">
          <div className="header-icon">✨</div>
          <div className="header-text">
            <h3>AI Scene Re-planning</h3>
            <p>Get AI suggestions to enhance this scene</p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="modal-content">
          {/* Current Scene Info */}
          <div className="scene-info">
            <div className="info-item">
              <span className="info-label">Scene</span>
              <span className="info-value">{scene.narrative_job}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Energy</span>
              <span className="info-value">{scene.energy}/10</span>
            </div>
            <div className="info-item">
              <span className="info-label">Duration</span>
              <span className="info-value">{scene.duration}s</span>
            </div>
            <div className="info-item">
              <span className="info-label">Blocks</span>
              <span className="info-value">{scene.blocks.length}</span>
            </div>
          </div>

          {/* Preset Prompts */}
          <div className="presets-section">
            <h4>Quick Actions</h4>
            <div className="presets-grid">
              {presets.map(preset => (
                <button
                  key={preset.id}
                  className={`preset-btn ${selectedPreset === preset.id ? 'selected' : ''}`}
                  onClick={() => setSelectedPreset(preset.id)}
                >
                  <span className="preset-icon">{preset.icon}</span>
                  <span className="preset-label">{preset.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Prompt */}
          <div className="custom-section">
            <h4>Custom Instructions</h4>
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Describe specific changes you want the AI to make..."
              rows={4}
            />
          </div>

          {/* Context Info */}
          {sceneContext?.previous && (
            <div className="context-section">
              <h4>Context</h4>
              <div className="context-item">
                <span className="context-label">Previous:</span>
                <span className="context-value">
                  {sceneContext.previous.narrative_job} (Energy {sceneContext.previous.energy})
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="cancel-btn" onClick={onClose}>
            Cancel
          </button>
          <button className="submit-btn" onClick={handleSubmit}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
            Generate Suggestions
          </button>
        </div>
      </div>

      <style jsx>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(4px);
        }

        .replan-modal {
          width: 550px;
          max-height: 85vh;
          background: #141418;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        }

        .modal-header {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 20px 24px;
          background: rgba(59, 130, 246, 0.05);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .header-icon {
          font-size: 32px;
        }

        .header-text {
          flex: 1;
        }

        .header-text h3 {
          margin: 0 0 4px 0;
          font-size: 18px;
          font-weight: 600;
        }

        .header-text p {
          margin: 0;
          font-size: 13px;
          color: #8e8e93;
        }

        .close-btn {
          background: none;
          border: none;
          color: #8e8e93;
          cursor: pointer;
          padding: 8px;
          border-radius: 8px;
        }

        .close-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #fafafa;
        }

        .modal-content {
          padding: 24px;
          max-height: 500px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .scene-info {
          display: flex;
          gap: 16px;
          padding: 16px;
          background: rgba(0, 0, 0, 0.2);
          border-radius: 12px;
        }

        .info-item {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 4px;
          text-align: center;
        }

        .info-label {
          font-size: 10px;
          color: #8e8e93;
          text-transform: uppercase;
        }

        .info-value {
          font-size: 14px;
          font-weight: 600;
          text-transform: capitalize;
        }

        .presets-section h4,
        .custom-section h4,
        .context-section h4 {
          margin: 0 0 12px 0;
          font-size: 12px;
          font-weight: 600;
          color: #a1a1aa;
          text-transform: uppercase;
        }

        .presets-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px;
        }

        .preset-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 14px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .preset-btn:hover {
          background: rgba(255, 255, 255, 0.06);
        }

        .preset-btn.selected {
          background: rgba(59, 130, 246, 0.1);
          border-color: rgba(59, 130, 246, 0.3);
        }

        .preset-icon {
          font-size: 18px;
        }

        .preset-label {
          font-size: 13px;
          color: #fafafa;
        }

        .custom-section textarea {
          width: 100%;
          padding: 12px;
          background: rgba(0, 0, 0, 0.3);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 10px;
          color: #fafafa;
          font-size: 14px;
          font-family: inherit;
          resize: none;
        }

        .custom-section textarea:focus {
          outline: none;
          border-color: rgba(59, 130, 246, 0.5);
        }

        .context-section {
          padding: 12px;
          background: rgba(0, 0, 0, 0.2);
          border-radius: 10px;
        }

        .context-item {
          display: flex;
          gap: 8px;
          font-size: 13px;
        }

        .context-label {
          color: #8e8e93;
        }

        .context-value {
          color: #fafafa;
          text-transform: capitalize;
        }

        .modal-footer {
          display: flex;
          gap: 12px;
          padding: 16px 24px;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
        }

        .cancel-btn,
        .submit-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px 20px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .cancel-btn {
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: #fafafa;
        }

        .cancel-btn:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .submit-btn {
          background: #3b82f6;
          border: none;
          color: #fff;
        }

        .submit-btn:hover {
          background: #2563eb;
        }
      `}</style>
    </div>
  );
};
