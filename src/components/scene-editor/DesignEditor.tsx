'use client';

import React from 'react';
import type { EditableScenePlan, LayoutOverride } from '../../types/scene-editor';
import {
  SCENE_COLOR_DEFAULTS,
  SCENE_TYPOGRAPHY_DEFAULTS,
  SCENE_MOTION_DEFAULTS,
  EASING_OPTIONS,
  isValidHexColor,
  normalizeHexColor,
} from '../../lib/scene-editor/design-defaults';

type LayoutTemplate = LayoutOverride['template'];

interface DesignEditorProps {
  scene: EditableScenePlan;
  onChange: (updates: Partial<EditableScenePlan>) => void;
}

const LAYOUT_TEMPLATES: { value: LayoutTemplate; label: string; icon: string }[] = [
  { value: 'default', label: 'Design System', icon: '🎨' },
  { value: 'centered', label: 'Centered Focus', icon: '⊙' },
  { value: 'left_heavy', label: 'Left Heavy', icon: '◀' },
  { value: 'right_heavy', label: 'Right Heavy', icon: '▶' },
  { value: 'full_bleed', label: 'Full Bleed', icon: '⛶' },
  { value: 'split', label: 'Split Screen', icon: '|▐' },
];

const FONT_OPTIONS = [
  { value: 'default', label: 'System Default' },
  { value: 'heading', label: 'Heading Font' },
  { value: 'mono', label: 'Monospace' },
  { value: 'display', label: 'Display Font' },
];

export const DesignEditor: React.FC<DesignEditorProps> = ({
  scene,
  onChange,
}) => {
  const [colorErrors, setColorErrors] = React.useState<Record<string, string>>({});

  const colors = scene.color_overrides || {};
  const typography = scene.typography_override || {};
  const motion = scene.motion_override || {};
  const layout = scene.layout_override || {};

  const handleColorChange = (key: string, value: string) => {
    const normalized = normalizeHexColor(value);
    const newColors = { ...colors, [key]: normalized };
    
    if (normalized && !isValidHexColor(normalized)) {
      setColorErrors(prev => ({ ...prev, [key]: 'Invalid hex color' }));
    } else {
      const { [key]: _, ...rest } = colorErrors;
      setColorErrors(rest);
    }
    
    onChange({ color_overrides: newColors });
  };

  return (
    <div className="design-editor">
      {/* Color Overrides */}
      <div className="section">
        <h4>Color Overrides</h4>
        <p className="hint">Override design system colors for this scene</p>

        <div className="color-grid">
          <div className="color-field">
            <label>Primary</label>
            <div className="color-input">
              <input
                type="color"
                value={colors.primary || SCENE_COLOR_DEFAULTS.primary}
                onChange={(e) => handleColorChange('primary', e.target.value)}
              />
              <input
                type="text"
                value={colors.primary || ''}
                onChange={(e) => handleColorChange('primary', e.target.value)}
                placeholder={SCENE_COLOR_DEFAULTS.primary}
                className={colorErrors.primary ? 'error' : ''}
              />
            </div>
            {colorErrors.primary && <span className="color-error">{colorErrors.primary}</span>}
          </div>

          <div className="color-field">
            <label>Accent</label>
            <div className="color-input">
              <input
                type="color"
                value={colors.accent || SCENE_COLOR_DEFAULTS.accent}
                onChange={(e) => handleColorChange('accent', e.target.value)}
              />
              <input
                type="text"
                value={colors.accent || ''}
                onChange={(e) => handleColorChange('accent', e.target.value)}
                placeholder={SCENE_COLOR_DEFAULTS.accent}
                className={colorErrors.accent ? 'error' : ''}
              />
            </div>
            {colorErrors.accent && <span className="color-error">{colorErrors.accent}</span>}
          </div>

          <div className="color-field">
            <label>Secondary</label>
            <div className="color-input">
              <input
                type="color"
                value={colors.secondary || SCENE_COLOR_DEFAULTS.secondary}
                onChange={(e) => handleColorChange('secondary', e.target.value)}
              />
              <input
                type="text"
                value={colors.secondary || ''}
                onChange={(e) => handleColorChange('secondary', e.target.value)}
                placeholder={SCENE_COLOR_DEFAULTS.secondary}
                className={colorErrors.secondary ? 'error' : ''}
              />
            </div>
            {colorErrors.secondary && <span className="color-error">{colorErrors.secondary}</span>}
          </div>

          <div className="color-field">
            <label>Background</label>
            <div className="color-input">
              <input
                type="color"
value={colors.background || SCENE_COLOR_DEFAULTS.background}
                onChange={(e) => handleColorChange('background', e.target.value)}
              />
              <input
                type="text"
                value={colors.background || ''}
                onChange={(e) => handleColorChange('background', e.target.value)}
                placeholder={SCENE_COLOR_DEFAULTS.background}
              />
            </div>
          </div>

          <div className="color-field">
            <label>Text</label>
            <div className="color-input">
              <input
                type="color"
                value={colors.text || SCENE_COLOR_DEFAULTS.text}
                onChange={(e) => handleColorChange('text', e.target.value)}
              />
              <input
                type="text"
                value={colors.text || ''}
                onChange={(e) => handleColorChange('text', e.target.value)}
                placeholder={SCENE_COLOR_DEFAULTS.text}
                className={colorErrors.text ? 'error' : ''}
              />
            </div>
            {colorErrors.text && <span className="color-error">{colorErrors.text}</span>}
          </div>
        </div>
      </div>

      {/* Typography */}
      <div className="section">
        <h4>Typography</h4>

        <div className="field-group">
          <label>Font Family</label>
          <select
            value={typography.font ?? SCENE_TYPOGRAPHY_DEFAULTS.font}
            onChange={(e) => onChange({
              typography_override: { ...typography, font: e.target.value as 'default' | 'heading' | 'mono' | 'display' },
            })}
          >
            {FONT_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label>Size Scale: {(typography.scale ?? SCENE_TYPOGRAPHY_DEFAULTS.scale).toFixed(1)}x</label>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.1"
            value={typography.scale ?? SCENE_TYPOGRAPHY_DEFAULTS.scale}
            onChange={(e) => onChange({
              typography_override: { ...typography, scale: parseFloat(e.target.value) },
            })}
          />
        </div>

        <div className="field-group">
          <label>Font Weight</label>
          <div className="weight-toggle">
            <button
              className={typography.weight === 'normal' || !typography.weight ? 'active' : ''}
              onClick={() => onChange({
                typography_override: { ...typography, weight: 'normal' },
              })}
            >
              Regular
            </button>
            <button
              className={typography.weight === 'bold' ? 'active' : ''}
              onClick={() => onChange({
                typography_override: { ...typography, weight: 'bold' },
              })}
            >
              Bold
            </button>
          </div>
        </div>
      </div>

      {/* Motion */}
      <div className="section">
        <h4>Motion Settings</h4>

        <div className="field-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={motion.reduced || false}
              onChange={(e) => onChange({
                motion_override: { ...motion, reduced: e.target.checked },
              })}
            />
            Reduce Motion
          </label>
          <span className="field-hint">Use simpler animations for accessibility</span>
        </div>

        <div className="field-group">
          <label>Animation Speed: {((motion.speed ?? SCENE_MOTION_DEFAULTS.speed) * 100).toFixed(0)}%</label>
          <input
            type="range"
            min="0.25"
            max="2"
            step="0.25"
            value={motion.speed ?? SCENE_MOTION_DEFAULTS.speed}
            onChange={(e) => onChange({
              motion_override: { ...motion, speed: parseFloat(e.target.value) },
            })}
          />
        </div>

        <div className="field-group">
          <label>Easing</label>
          <select
            value={motion.easing || SCENE_MOTION_DEFAULTS.easing}
            onChange={(e) => onChange({
              motion_override: { ...motion, easing: e.target.value },
            })}
          >
            {EASING_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Layout */}
      <div className="section">
        <h4>Layout Template</h4>

        <div className="layout-grid">
          {LAYOUT_TEMPLATES.map(tpl => (
            <button
              key={tpl.value}
              className={`layout-btn ${layout.template === tpl.value || (!layout.template && tpl.value === 'default') ? 'active' : ''}`}
              onClick={() => onChange({
                layout_override: { ...layout, template: tpl.value },
              })}
            >
              <span className="layout-icon">{tpl.icon}</span>
              <span className="layout-label">{tpl.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Reset Button */}
      {(Object.keys(colors).length > 0 || Object.keys(typography).length > 0 || Object.keys(motion).length > 0 || Object.keys(layout).length > 0) && (
        <button
          className="reset-btn"
          onClick={() => onChange({
            color_overrides: undefined,
            typography_override: undefined,
            motion_override: undefined,
            layout_override: undefined,
          })}
        >
          Reset to Design System
        </button>
      )}

      <style jsx>{`
        .design-editor {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .section {
          background: rgba(0, 0, 0, 0.2);
          border-radius: 12px;
          padding: 16px;
        }

        .section h4 {
          margin: 0 0 4px 0;
          font-size: 13px;
          font-weight: 600;
        }

        .hint {
          margin: 0 0 12px 0;
          font-size: 11px;
          color: #8e8e93;
        }

        .color-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
        }

        .color-field {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .color-field label {
          font-size: 10px;
          color: #8e8e93;
          text-transform: uppercase;
        }

        .color-input {
          display: flex;
          gap: 6px;
        }

        .color-input input[type="color"] {
          width: 32px;
          height: 32px;
          padding: 0;
          border: none;
          border-radius: 6px;
          cursor: pointer;
        }

        .color-input input[type="text"] {
          flex: 1;
          padding: 6px 8px;
          background: rgba(0, 0, 0, 0.3);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 6px;
          color: #fafafa;
          font-size: 11px;
          font-family: monospace;
        }

        .color-input input[type="text"]:focus {
          outline: none;
          border-color: rgba(59, 130, 246, 0.5);
        }

        .color-input input[type="text"].error {
          border-color: #ef4444;
          background: rgba(239, 68, 68, 0.1);
        }

        .color-error {
          font-size: 10px;
          color: #ef4444;
          margin-top: 2px;
        }

        .field-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-bottom: 12px;
        }

        .field-group:last-child {
          margin-bottom: 0;
        }

        .field-group label {
          font-size: 11px;
          color: #8e8e93;
        }

        .field-group select {
          padding: 8px 12px;
          background: rgba(0, 0, 0, 0.3);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 6px;
          color: #fafafa;
          font-size: 13px;
        }

        .field-group input[type="range"] {
          width: 100%;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
        }

        .checkbox-label input {
          width: 16px;
          height: 16px;
        }

        .field-hint {
          font-size: 10px;
          color: #71717a;
        }

        .weight-toggle {
          display: flex;
          gap: 4px;
        }

        .weight-toggle button {
          flex: 1;
          padding: 8px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 6px;
          color: #8e8e93;
          font-size: 12px;
          cursor: pointer;
        }

        .weight-toggle button.active {
          background: rgba(59, 130, 246, 0.1);
          border-color: rgba(59, 130, 246, 0.3);
          color: #3b82f6;
        }

        .layout-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 6px;
        }

        .layout-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          padding: 10px 8px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .layout-btn:hover {
          background: rgba(255, 255, 255, 0.06);
        }

        .layout-btn.active {
          background: rgba(59, 130, 246, 0.1);
          border-color: rgba(59, 130, 246, 0.3);
        }

        .layout-icon {
          font-size: 16px;
        }

        .layout-label {
          font-size: 10px;
          color: #8e8e93;
        }

        .layout-btn.active .layout-label {
          color: #3b82f6;
        }

        .reset-btn {
          padding: 10px;
          background: transparent;
          border: 1px dashed rgba(255, 255, 255, 0.2);
          border-radius: 8px;
          color: #8e8e93;
          font-size: 12px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .reset-btn:hover {
          color: #fafafa;
          border-color: rgba(255, 255, 255, 0.3);
        }
      `}</style>
    </div>
  );
};
