'use client';

import React from 'react';
import type { LayerBlock } from '../../types/scene-editor';

interface BlockEditorProps {
  block: LayerBlock;
  onChange: (updates: Partial<LayerBlock>) => void;
  onClose: () => void;
}

const BLOCK_ROLE_OPTIONS = [
  { value: 'primary_subject', label: 'Primary Subject' },
  { value: 'supporting_context', label: 'Supporting Context' },
  { value: 'annotation', label: 'Annotation' },
  { value: 'transition_device', label: 'Transition Device' },
  { value: 'texture', label: 'Texture' },
];

const BEHAVIOR_OPTIONS = [
  { value: 'static', label: 'Static' },
  { value: 'fade_in', label: 'Fade In' },
  { value: 'fade_out', label: 'Fade Out' },
  { value: 'slide_in', label: 'Slide In' },
  { value: 'slide_out', label: 'Slide Out' },
  { value: 'scale_in', label: 'Scale In' },
  { value: 'scale_out', label: 'Scale Out' },
  { value: 'draw', label: 'Draw' },
  { value: 'type', label: 'Type' },
  { value: 'count', label: 'Count' },
  { value: 'grow', label: 'Grow' },
  { value: 'pulse', label: 'Pulse' },
  { value: 'glitch', label: 'Glitch' },
  { value: 'wave', label: 'Wave' },
];

export const BlockEditor: React.FC<BlockEditorProps> = ({
  block,
  onChange,
  onClose,
}) => {
  return (
    <div className="block-editor">
      <div className="editor-header">
        <h4>Edit Component</h4>
        <button onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div className="editor-content">
        {/* Type */}
        <div className="field-group">
          <label>Type</label>
          <div className="type-display">{block.type}</div>
        </div>

        {/* Role */}
        <div className="field-group">
          <label>Role in Shot</label>
          <select
            value={block.role_in_shot}
            onChange={(e) => onChange({ role_in_shot: e.target.value as LayerBlock['role_in_shot'] })}
          >
            {BLOCK_ROLE_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Visual Dominance */}
        <div className="field-group">
          <label>Visual Dominance ({block.visual_dominance}/5)</label>
          <input
            type="range"
            min="1"
            max="5"
            value={block.visual_dominance}
            onChange={(e) => onChange({ visual_dominance: parseInt(e.target.value) })}
          />
          <div className="dominance-preview">
            {Array.from({ length: 5 }, (_, i) => (
              <div
                key={i}
                className={`dom-pip ${i < block.visual_dominance ? 'active' : ''}`}
                style={{
                  width: 20 + i * 10,
                  height: 20 + i * 10,
                  opacity: i < block.visual_dominance ? 1 : 0.2,
                }}
              />
            ))}
          </div>
        </div>

        {/* Reason to Exist */}
        <div className="field-group">
          <label>Reason to Exist</label>
          <textarea
            value={block.reason_to_exist}
            onChange={(e) => onChange({ reason_to_exist: e.target.value })}
            placeholder="Why is this component in this shot?"
            rows={2}
          />
        </div>

        {/* Entry Behavior */}
        <div className="field-group">
          <label>Entry Behavior</label>
          <select
            value={block.entry_behavior}
            onChange={(e) => onChange({ entry_behavior: e.target.value })}
          >
            {BEHAVIOR_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Active Behavior */}
        <div className="field-group">
          <label>Active Behavior</label>
          <select
            value={block.active_behavior}
            onChange={(e) => onChange({ active_behavior: e.target.value })}
          >
            {BEHAVIOR_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Exit Behavior */}
        <div className="field-group">
          <label>Exit Behavior</label>
          <select
            value={block.exit_behavior}
            onChange={(e) => onChange({ exit_behavior: e.target.value })}
          >
            {BEHAVIOR_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Data Binding */}
        {block.data_binding && (
          <div className="field-group">
            <label>Data Binding</label>
            <input
              type="text"
              value={block.data_binding}
              onChange={(e) => onChange({ data_binding: e.target.value })}
            />
          </div>
        )}

        {/* Text Content */}
        {block.text_content !== undefined && (
          <div className="field-group">
            <label>Text Content</label>
            <textarea
              value={block.text_content}
              onChange={(e) => onChange({ text_content: e.target.value })}
              rows={3}
            />
          </div>
        )}

        {/* Fallback Component */}
        <div className="field-group">
          <label>Fallback Component</label>
          <input
            type="text"
            value={block.fallback_component || ''}
            onChange={(e) => onChange({ fallback_component: e.target.value })}
            placeholder="Component to use if this one fails"
          />
        </div>
      </div>

      <style jsx>{`
        .block-editor {
          background: rgba(0, 0, 0, 0.2);
          border-radius: 12px;
          overflow: hidden;
        }

        .editor-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          background: rgba(255, 255, 255, 0.03);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .editor-header h4 {
          margin: 0;
          font-size: 14px;
          font-weight: 600;
        }

        .editor-header button {
          background: none;
          border: none;
          color: #8e8e93;
          cursor: pointer;
          padding: 4px;
        }

        .editor-header button:hover {
          color: #fafafa;
        }

        .editor-content {
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .field-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .field-group label {
          font-size: 11px;
          font-weight: 600;
          color: #8e8e93;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .type-display {
          padding: 8px 12px;
          background: rgba(59, 130, 246, 0.1);
          border-radius: 6px;
          font-size: 13px;
          color: #3b82f6;
          font-weight: 500;
        }

        .field-group select,
        .field-group input,
        .field-group textarea {
          padding: 8px 12px;
          background: rgba(0, 0, 0, 0.3);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 6px;
          color: #fafafa;
          font-size: 13px;
          font-family: inherit;
        }

        .field-group select:focus,
        .field-group input:focus,
        .field-group textarea:focus {
          outline: none;
          border-color: rgba(59, 130, 246, 0.5);
        }

        .field-group textarea {
          resize: vertical;
        }

        .dominance-preview {
          display: flex;
          align-items: flex-end;
          gap: 4px;
          height: 60px;
          padding-top: 8px;
        }

        .dom-pip {
          border-radius: 50%;
          background: #3b82f6;
          transition: all 0.2s;
        }
      `}</style>
    </div>
  );
};
