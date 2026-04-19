'use client';

import React, { useState, useEffect } from 'react';
import { TRANSITION_REGISTRY, getTransitionsByType, type TransitionDefinition } from '../../registry/transitions';

interface TransitionPickerProps {
  value: string;
  onChange: (type: string) => void;
  onClose: () => void;
}

const TRANSITION_TYPES = [
  { id: 'fade', name: 'Fade', icon: '◐' },
  { id: 'cut', name: 'Cut', icon: '✂' },
  { id: 'wipe', name: 'Wipe', icon: '→' },
  { id: 'zoom', name: 'Zoom', icon: '⊙' },
  { id: 'glitch', name: 'Glitch', icon: '⚡' },
  { id: 'slide', name: 'Slide', icon: '⇉' },
  { id: 'special', name: 'Special', icon: '✨' },
];

export const TransitionPicker: React.FC<TransitionPickerProps> = ({
  value,
  onChange,
  onClose,
}) => {
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [transitions, setTransitions] = useState<TransitionDefinition[]>(TRANSITION_REGISTRY);

  const typeMap: Record<string, TransitionDefinition["type"]> = {
    fade: 'fade',
    cut: 'cut',
    wipe: 'wipe',
    zoom: 'zoom',
    glitch: 'glitch',
    slide: 'slide',
    special: 'special',
  };

  useEffect(() => {
    if (selectedType) {
      const filtered = getTransitionsByType(typeMap[selectedType] || 'fade');
      setTransitions(filtered);
    } else {
      setTransitions(TRANSITION_REGISTRY);
    }
  }, [selectedType, typeMap]);

  return (
    <div className="transition-picker">
      <div className="picker-header">
        <h4>Select Transition</h4>
        <button onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div className="type-tabs">
        <button
          className={!selectedType ? 'active' : ''}
          onClick={() => setSelectedType(null)}
        >
          All
        </button>
        {TRANSITION_TYPES.map(type => (
          <button
            key={type.id}
            className={selectedType === type.id ? 'active' : ''}
            onClick={() => setSelectedType(type.id)}
          >
            <span className="tab-icon">{type.icon}</span>
            {type.name}
          </button>
        ))}
      </div>

      <div className="transition-list">
        {transitions.map(t => (
          <button
            key={t.id}
            className={`transition-item ${value === t.id ? 'selected' : ''}`}
            onClick={() => onChange(t.id)}
          >
            <div className="transition-icon">
              {getTransitionIcon(t.id)}
            </div>
            <div className="transition-info">
              <span className="transition-name">{t.name}</span>
              <span className="transition-meta">
                {t.duration_ms}ms • Energy {t.energy_impact > 0 ? '+' : ''}{t.energy_impact}
              </span>
            </div>
            {value === t.id && (
              <div className="selected-check">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <polyline points="20,6 9,17 4,12" />
                </svg>
              </div>
            )}
          </button>
        ))}
      </div>

      <style jsx>{`
        .transition-picker {
          width: 320px;
          background: #1a1a1f;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
        }

        .picker-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .picker-header h4 {
          margin: 0;
          font-size: 14px;
        }

        .picker-header button {
          background: none;
          border: none;
          color: #8e8e93;
          cursor: pointer;
        }

        .type-tabs {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
          padding: 8px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .type-tabs button {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 6px 10px;
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 6px;
          color: #8e8e93;
          font-size: 11px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .type-tabs button:hover {
          background: rgba(255, 255, 255, 0.05);
          color: #fafafa;
        }

        .type-tabs button.active {
          background: rgba(59, 130, 246, 0.1);
          border-color: rgba(59, 130, 246, 0.3);
          color: #3b82f6;
        }

        .tab-icon {
          font-size: 12px;
        }

        .transition-list {
          max-height: 300px;
          overflow-y: auto;
          padding: 8px;
        }

        .transition-item {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 10px 12px;
          background: transparent;
          border: 1px solid transparent;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
          text-align: left;
        }

        .transition-item:hover {
          background: rgba(255, 255, 255, 0.03);
        }

        .transition-item.selected {
          background: rgba(59, 130, 246, 0.1);
          border-color: rgba(59, 130, 246, 0.3);
        }

        .transition-icon {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 6px;
          font-size: 16px;
        }

        .transition-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .transition-name {
          font-size: 13px;
          font-weight: 500;
        }

        .transition-meta {
          font-size: 11px;
          color: #8e8e93;
        }

        .selected-check {
          color: #3b82f6;
        }
      `}</style>
    </div>
  );
};

function getTransitionIcon(type: string): string {
  switch (type) {
    case 'fade':
    case 'fade_from_black':
    case 'fade_to_black':
    case 'blur_dissolve':
    case 'scale_fade':
      return '◐';
    case 'cut':
      return '✂';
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
    case 'iris_in':
    case 'iris_out':
      return '◎';
    case 'push':
      return '⇉';
    case 'flash_white':
    case 'flash_red':
      return '💥';
    case 'slide_up':
    case 'slide_down':
      return '↕';
    case 'morph':
      return '↔';
    case 'draw_line':
      return '─';
    case 'spin':
      return '↻';
    case 'split_horizontal':
      return '═';
    case 'split_vertical':
      return '║';
    default:
      return '○';
  }
}
