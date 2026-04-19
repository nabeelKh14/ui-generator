'use client';

import React, { useState, useEffect, useCallback } from 'react';
import type { BlockSuggestion } from '../../types/scene-editor';

interface BlockTypePickerProps {
  onSelect: (type: string) => void;
  onClose: () => void;
  sceneEnergy: number;
}

const COMPONENT_CATEGORIES = [
  {
    name: 'Data Visualization',
    types: ['chart_bar', 'chart_sparkline', 'chart_line', 'chart_pie', 'counter_number', 'stat_burst'],
  },
  {
    name: 'Typography',
    types: ['kinetic_typography', 'staggered_text', 'glitch_text', 'editorial_news', 'quote_pull', 'typewriter'],
  },
  {
    name: 'Layout',
    types: ['bento_grid', 'split_screen', 'timeline_sequence', 'process_flow', 'data_card', 'metric_card'],
  },
  {
    name: 'Visual Elements',
    types: ['globe_element', 'map_element', 'particle_explosion', 'silk_background', 'grainient', 'magic_rings', 'line_waves', 'aurora_blur', 'logo_loop'],
  },
];

const COMPONENT_LABELS: Record<string, { name: string; description: string; icon: string }> = {
  chart_bar: { name: 'Bar Chart', description: 'Compare values across categories', icon: '📊' },
  chart_sparkline: { name: 'Sparkline', description: 'Compact trend visualization', icon: '📈' },
  chart_line: { name: 'Line Chart', description: 'Show trends over time', icon: '📉' },
  chart_pie: { name: 'Pie Chart', description: 'Show proportions of a whole', icon: '🥧' },
  counter_number: { name: 'Counter', description: 'Animated number counting up', icon: '🔢' },
  stat_burst: { name: 'Stat Burst', description: 'Impactful single statistic', icon: '💥' },
  data_card: { name: 'Data Card', description: 'Compact data with context', icon: '🃏' },
  metric_card: { name: 'Metric Card', description: 'KPI with trend indicator', icon: '📏' },
  kinetic_typography: { name: 'Kinetic Text', description: 'Animated text choreography', icon: '✨' },
  staggered_text: { name: 'Staggered Text', description: 'Words animate in sequence', icon: '📝' },
  glitch_text: { name: 'Glitch Text', description: 'Digital distortion effect', icon: '⚡' },
  editorial_news: { name: 'Editorial', description: 'News-style typography', icon: '📰' },
  quote_pull: { name: 'Quote', description: 'Featured quote with attribution', icon: '💬' },
  timeline_sequence: { name: 'Timeline', description: 'Sequential events or steps', icon: '📅' },
  process_flow: { name: 'Process Flow', description: 'Step-by-step workflow', icon: '🔄' },
  bento_grid: { name: 'Bento Grid', description: 'Asymmetric grid layout', icon: '🍱' },
  split_screen: { name: 'Split Screen', description: 'Side-by-side comparison', icon: '⬜' },
  globe_element: { name: 'Globe', description: 'World or region visualization', icon: '🌍' },
  map_element: { name: 'Map', description: 'Geographic data display', icon: '🗺️' },
  particle_explosion: { name: 'Particles', description: 'Animated particle system', icon: '✨' },
  silk_background: { name: 'Silk Background', description: 'Flowing gradient animation', icon: '🌊' },
  grainient: { name: 'Gradient', description: 'Color gradient background', icon: '🎨' },
  magic_rings: { name: 'Rings', description: 'Concentric animated circles', icon: '⭕' },
  line_waves: { name: 'Line Waves', description: 'Wavy line animation', icon: '〰️' },
  aurora_blur: { name: 'Aurora', description: 'Northern lights effect', icon: '🌌' },
  logo_loop: { name: 'Logo Loop', description: 'Marquee of logos', icon: '🔄' },
  typewriter: { name: 'Typewriter', description: 'Text typing animation', icon: '⌨️' },
  custom: { name: 'Custom', description: 'User-defined component', icon: '⚙️' },
};

export const BlockTypePicker: React.FC<BlockTypePickerProps> = ({
  onSelect,
  onClose,
  sceneEnergy,
}) => {
  const [suggestions, setSuggestions] = useState<BlockSuggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const fetchAISuggestions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/suggest-blocks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ energy: sceneEnergy }),
      });
      if (res.ok) {
        const data = await res.json();
        setSuggestions(data.suggestions || []);
      }
    } catch (e) {
      console.error('Failed to fetch block suggestions:', e);
    }
    setLoading(false);
  }, [sceneEnergy]);

  useEffect(() => {
    fetchAISuggestions();
  }, [fetchAISuggestions]);

  return (
    <div className="block-type-picker">
      <div className="picker-header">
        <h4>Add Component</h4>
        <button onClick={onClose}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* AI Suggestions */}
      {loading ? (
        <div className="loading-suggestions">
          <div className="spinner" />
          <span>Getting AI suggestions...</span>
        </div>
      ) : suggestions.length > 0 && !selectedCategory && (
        <div className="ai-suggestions">
          <h5>✨ AI Suggested for Energy {sceneEnergy}</h5>
          <div className="suggestion-list">
            {suggestions.map((s) => (
              <button
                key={s.type}
                className="suggestion-btn"
                onClick={() => onSelect(s.type)}
              >
                <span className="suggestion-icon">
                  {COMPONENT_LABELS[s.type]?.icon || '📦'}
                </span>
                <div className="suggestion-info">
                  <span className="suggestion-name">
                    {COMPONENT_LABELS[s.type]?.name || s.type}
                  </span>
                  <span className="suggestion-reason">{s.reason}</span>
                </div>
                <span className="confidence">{Math.round(s.confidence * 100)}%</span>
              </button>
            ))}
          </div>
          <div className="divider">
            <span>or browse all</span>
          </div>
        </div>
      )}

      {/* Category Tabs */}
      {!selectedCategory && (
        <div className="category-tabs">
          {COMPONENT_CATEGORIES.map(cat => (
            <button
              key={cat.name}
              className="category-tab"
              onClick={() => setSelectedCategory(cat.name)}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {/* Component Grid */}
      <div className="component-grid">
        {(selectedCategory ? COMPONENT_CATEGORIES.find(c => c.name === selectedCategory)?.types || [] : Object.keys(COMPONENT_LABELS)).map(type => {
          const info = COMPONENT_LABELS[type];
          if (!info) return null;
          
          return (
            <button
              key={type}
              className="component-btn"
              onClick={() => onSelect(type)}
            >
              <span className="component-icon">{info.icon}</span>
              <span className="component-name">{info.name}</span>
            </button>
          );
        })}
      </div>

      {selectedCategory && (
        <button className="back-btn" onClick={() => setSelectedCategory(null)}>
          ← Back to categories
        </button>
      )}

      <style jsx>{`
        .block-type-picker {
          position: absolute;
          top: 100%;
          right: 0;
          width: 350px;
          max-height: 500px;
          background: #1a1a1f;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
          z-index: 100;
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

        .loading-suggestions {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 24px;
          color: #8e8e93;
        }

        .spinner {
          width: 20px;
          height: 20px;
          border: 2px solid rgba(255, 255, 255, 0.1);
          border-top-color: #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .ai-suggestions {
          padding: 12px 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .ai-suggestions h5 {
          margin: 0 0 10px 0;
          font-size: 12px;
          color: #3b82f6;
        }

        .suggestion-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .suggestion-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          background: rgba(59, 130, 246, 0.05);
          border: 1px solid rgba(59, 130, 246, 0.2);
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
          text-align: left;
        }

        .suggestion-btn:hover {
          background: rgba(59, 130, 246, 0.1);
        }

        .suggestion-icon {
          font-size: 18px;
        }

        .suggestion-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .suggestion-name {
          font-size: 13px;
          font-weight: 500;
          color: #fafafa;
        }

        .suggestion-reason {
          font-size: 11px;
          color: #8e8e93;
        }

        .confidence {
          font-size: 11px;
          color: #3b82f6;
          font-weight: 600;
        }

        .divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 12px;
          color: #8e8e93;
          font-size: 11px;
        }

        .divider::before,
        .divider::after {
          content: '';
          flex: 1;
          height: 1px;
          background: rgba(255, 255, 255, 0.1);
        }

        .category-tabs {
          display: flex;
          padding: 8px;
          gap: 4px;
          overflow-x: auto;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .category-tab {
          padding: 6px 12px;
          background: transparent;
          border: none;
          border-radius: 6px;
          color: #8e8e93;
          font-size: 12px;
          cursor: pointer;
          white-space: nowrap;
        }

        .category-tab:hover {
          background: rgba(255, 255, 255, 0.05);
          color: #fafafa;
        }

        .component-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 6px;
          padding: 12px;
          max-height: 300px;
          overflow-y: auto;
        }

        .component-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          padding: 12px 8px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .component-btn:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 255, 255, 0.15);
        }

        .component-icon {
          font-size: 20px;
        }

        .component-name {
          font-size: 11px;
          color: #a1a1aa;
          text-align: center;
        }

        .back-btn {
          width: 100%;
          padding: 10px;
          background: rgba(255, 255, 255, 0.03);
          border: none;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          color: #8e8e93;
          font-size: 12px;
          cursor: pointer;
        }

        .back-btn:hover {
          color: #fafafa;
          background: rgba(255, 255, 255, 0.05);
        }
      `}</style>
    </div>
  );
};
