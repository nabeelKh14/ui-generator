'use client';

import React, { useState } from 'react';
import type { EditableScenePlan, AIPrompt } from '../../types/scene-editor';

interface ScriptEditorProps {
  scene: EditableScenePlan;
  aiPrompts: AIPrompt[];
  onChange: (updates: Partial<EditableScenePlan>) => void;
  onAIReplan: (visualPrompt: string, audioPrompt: string) => void;
  isGenerating: boolean;
}

export const ScriptEditor: React.FC<ScriptEditorProps> = ({
  scene,
  aiPrompts,
  onChange,
  onAIReplan,
  isGenerating,
}) => {
  const [customPrompt, setCustomPrompt] = useState('');
  const [showAllPrompts, setShowAllPrompts] = useState(false);

  const handleAIPromptSelect = (prompt: AIPrompt) => {
    const combinedPrompt = `${prompt.prompt} ${customPrompt}`.trim();
    onAIReplan(
      combinedPrompt,
      scene.audio_prompt || ''
    );
  };

  return (
    <div className="script-editor">
      {/* AI Suggestions Section */}
      <div className="ai-section">
        <h4>
          <span className="ai-icon">✨</span>
          AI Suggestions
        </h4>
        <p className="hint">
          Context-aware prompts based on scene type and energy level
        </p>

        <div className="ai-prompts-grid">
          {aiPrompts.slice(0, showAllPrompts ? aiPrompts.length : 6).map((prompt) => (
            <button
              key={prompt.id}
              className="ai-prompt-btn"
              onClick={() => handleAIPromptSelect(prompt)}
              disabled={isGenerating}
            >
              <span className="prompt-icon">{prompt.icon}</span>
              <span className="prompt-label">{prompt.label}</span>
            </button>
          ))}
        </div>

        {aiPrompts.length > 6 && (
          <button
            className="show-more-btn"
            onClick={() => setShowAllPrompts(!showAllPrompts)}
          >
            {showAllPrompts ? 'Show Less' : `Show ${aiPrompts.length - 6} More`}
          </button>
        )}

        <div className="custom-prompt-section">
          <textarea
            placeholder="Describe custom changes you want..."
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            rows={3}
          />
          <button
            className="custom-submit-btn"
            onClick={() => {
              if (customPrompt.trim()) {
                handleAIPromptSelect({
                  id: 'custom',
                  label: 'Custom',
                  prompt: customPrompt,
                  icon: '💬',
                  sceneTypes: ['all'],
                  energyRange: [1, 10],
                  enabled: true,
                });
              }
            }}
            disabled={!customPrompt.trim() || isGenerating}
          >
            {isGenerating ? 'Generating...' : 'Apply with AI'}
          </button>
        </div>
      </div>

      {/* Editable Fields */}
      <div className="editable-fields">
        {/* Narration Text */}
        <div className="field-group">
          <label>Narration Text</label>
          <textarea
            value={scene.narration_text || ''}
            onChange={(e) => onChange({ narration_text: e.target.value })}
            placeholder="The spoken script for this scene..."
            rows={4}
          />
          <div className="field-meta">
            <span className="field-hint">The audio narration for this scene</span>
            <span className="char-count">
              {scene.narration_text?.length || 0} chars / ~{Math.ceil((scene.narration_text?.split(/\s+/).filter(Boolean).length || 0) / 2.5)}s
            </span>
          </div>
        </div>

        {/* Visual Prompt */}
        <div className="field-group">
          <label>Visual Prompt</label>
          <textarea
            value={scene.visual_prompt || scene.visual_summary || ''}
            onChange={(e) => onChange({ visual_prompt: e.target.value })}
            placeholder="Describe the visual treatment..."
            rows={4}
          />
          <span className="field-hint">
            {scene.visual_summary ? 'Original: ' + scene.visual_summary.slice(0, 50) + '...' : 'No original visual summary'}
          </span>
        </div>

        {/* Audio Prompt */}
        <div className="field-group">
          <label>Audio Prompt</label>
          <textarea
            value={scene.audio_prompt || ''}
            onChange={(e) => onChange({ audio_prompt: e.target.value })}
            placeholder="Describe the audio tone and delivery style..."
            rows={3}
          />
          <span className="field-hint">Tone, pace, emphasis for the voiceover</span>
        </div>

        {/* Emotional Job */}
        <div className="field-group">
          <label>Emotional Impact</label>
          <input
            type="text"
            value={scene.emotional_job || ''}
            onChange={(e) => onChange({ emotional_job: e.target.value })}
            placeholder="What feeling should this scene evoke?"
          />
        </div>

        {/* Why Not Generic */}
        <div className="field-group">
          <label>Differentiation</label>
          <textarea
            value={scene.why_not_generic || ''}
            onChange={(e) => onChange({ why_not_generic: e.target.value })}
            placeholder="Why is this scene better than generic alternatives?"
            rows={2}
          />
        </div>
      </div>

      <style jsx>{`
        .script-editor {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .ai-section {
          padding: 16px;
          background: rgba(59, 130, 246, 0.05);
          border: 1px solid rgba(59, 130, 246, 0.2);
          border-radius: 12px;
        }

        .ai-section h4 {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0 0 4px 0;
          font-size: 14px;
          font-weight: 600;
        }

        .ai-icon {
          font-size: 16px;
        }

        .hint {
          margin: 0 0 12px 0;
          font-size: 12px;
          color: #8e8e93;
        }

        .ai-prompts-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 8px;
          margin-bottom: 12px;
        }

        .ai-prompt-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 12px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 8px;
          color: #fafafa;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .ai-prompt-btn:hover:not(:disabled) {
          background: rgba(59, 130, 246, 0.1);
          border-color: rgba(59, 130, 246, 0.3);
        }

        .ai-prompt-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .prompt-icon {
          font-size: 14px;
        }

        .prompt-label {
          flex: 1;
          text-align: left;
        }

        .show-more-btn {
          width: 100%;
          padding: 8px;
          background: transparent;
          border: 1px dashed rgba(255, 255, 255, 0.2);
          border-radius: 6px;
          color: #8e8e93;
          font-size: 12px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .show-more-btn:hover {
          color: #fafafa;
          border-color: rgba(255, 255, 255, 0.3);
        }

        .custom-prompt-section {
          margin-top: 12px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .custom-prompt-section textarea {
          width: 100%;
          padding: 10px;
          background: rgba(0, 0, 0, 0.3);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          color: #fafafa;
          font-size: 13px;
          resize: none;
          font-family: inherit;
        }

        .custom-prompt-section textarea:focus {
          outline: none;
          border-color: rgba(59, 130, 246, 0.5);
        }

        .custom-submit-btn {
          padding: 10px;
          background: #3b82f6;
          border: none;
          border-radius: 8px;
          color: #fff;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .custom-submit-btn:hover:not(:disabled) {
          background: #2563eb;
        }

        .custom-submit-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .editable-fields {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .field-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .field-group label {
          font-size: 12px;
          font-weight: 600;
          color: #a1a1aa;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .field-group input,
        .field-group textarea {
          padding: 10px 12px;
          background: rgba(0, 0, 0, 0.3);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          color: #fafafa;
          font-size: 14px;
          font-family: inherit;
        }

        .field-group textarea {
          resize: vertical;
          min-height: 60px;
        }

        .field-group input:focus,
        .field-group textarea:focus {
          outline: none;
          border-color: rgba(59, 130, 246, 0.5);
        }

        .field-hint {
          font-size: 11px;
          color: #71717a;
        }

        .field-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 4px;
        }

        .char-count {
          font-size: 10px;
          color: #71717a;
          font-family: monospace;
        }
      `}</style>
    </div>
  );
};
