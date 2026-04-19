'use client';

import React, { useState } from 'react';
import { z } from 'zod';
import type { EditableScenePlan, BlockTypeSchema, LayerBlock } from '../../types/scene-editor';
import { LayerBlockSchema } from '../../schemas/cinematicInfographicSchema';
import { BlockTypePicker } from './BlockTypePicker';
import { BlockEditor } from './BlockEditor';

interface BlockComposerProps {
  scene: EditableScenePlan;
  onChange: (updates: Partial<EditableScenePlan>) => void;
}

const BLOCK_TYPE_LABELS: Record<string, string> = {
  chart_bar: 'Bar Chart',
  chart_sparkline: 'Sparkline',
  chart_line: 'Line Chart',
  chart_pie: 'Pie Chart',
  counter_number: 'Counter',
  stat_burst: 'Stat Burst',
  data_card: 'Data Card',
  metric_card: 'Metric Card',
  kinetic_typography: 'Kinetic Text',
  staggered_text: 'Staggered Text',
  glitch_text: 'Glitch Text',
  editorial_news: 'Editorial',
  quote_pull: 'Quote',
  timeline_sequence: 'Timeline',
  process_flow: 'Process Flow',
  bento_grid: 'Bento Grid',
  split_screen: 'Split Screen',
  globe_element: 'Globe',
  map_element: 'Map',
  particle_explosion: 'Particles',
  silk_background: 'Silk BG',
  grainient: 'Gradient',
  magic_rings: 'Rings',
  line_waves: 'Line Waves',
  aurora_blur: 'Aurora',
  logo_loop: 'Logo Loop',
  typewriter: 'Typewriter',
  custom: 'Custom',
};

const BLOCK_ROLE_LABELS: Record<string, string> = {
  primary_subject: 'Primary',
  supporting_context: 'Supporting',
  annotation: 'Annotation',
  transition_device: 'Transition',
  texture: 'Texture',
};

const generateBlockId = (): string => {
  return `block_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
};

const validateBlock = (block: unknown): { valid: boolean; errors: string[] } => {
  try {
    const result = LayerBlockSchema.safeParse(block);
    if (result.success) {
      return { valid: true, errors: [] };
    }
    return { 
      valid: false, 
      errors: result.error.issues.map(i => `${i.path.join('.')}: ${i.message}`) 
    };
  } catch {
    return { valid: false, errors: ['Schema validation failed'] };
  }
};

export const BlockComposer: React.FC<BlockComposerProps> = ({
  scene,
  onChange,
}) => {
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [showAddPicker, setShowAddPicker] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string[]>>({});

  const selectedBlock = scene.blocks.find(b => b.block_id === selectedBlockId);

  const handleAddBlock = (type: string) => {
    const newBlock: LayerBlock = {
      block_id: generateBlockId(),
      type: type as LayerBlock['type'],
      role_in_shot: 'primary_subject',
      visual_dominance: 5,
      reason_to_exist: 'User added',
      entry_behavior: 'fade_in',
      active_behavior: 'static',
      exit_behavior: 'fade_out',
    };
    
    const validation = validateBlock(newBlock);
    if (!validation.valid) {
      setValidationErrors({ [newBlock.block_id]: validation.errors });
      return;
    }
    
    onChange({ blocks: [...scene.blocks, newBlock] });
    setSelectedBlockId(newBlock.block_id);
    setShowAddPicker(false);
    setValidationErrors(prev => {
      const { [newBlock.block_id]: _, ...rest } = prev;
      return rest;
    });
  };

  const handleDeleteBlock = (blockId: string) => {
    onChange({ blocks: scene.blocks.filter(b => b.block_id !== blockId) });
    if (selectedBlockId === blockId) {
      setSelectedBlockId(null);
    }
  };

  const handleUpdateBlock = (blockId: string, updates: Partial<LayerBlock>) => {
    const block = scene.blocks.find(b => b.block_id === blockId);
    if (!block) return;
    
    const updatedBlock = { ...block, ...updates };
    const validation = validateBlock(updatedBlock);
    
    if (!validation.valid) {
      setValidationErrors(prev => ({ ...prev, [blockId]: validation.errors }));
    } else {
      setValidationErrors(prev => {
        const { [blockId]: _, ...rest } = prev;
        return rest;
      });
    }
    
    onChange({
      blocks: scene.blocks.map(b =>
        b.block_id === blockId ? updatedBlock : b
      ),
    });
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newBlocks = [...scene.blocks];
    const [removed] = newBlocks.splice(draggedIndex, 1);
    newBlocks.splice(index, 0, removed);
    onChange({ blocks: newBlocks });
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  return (
    <div className="block-composer">
      {/* Block List */}
      <div className="block-list-section">
        <div className="section-header">
          <h4>Scene Components ({scene.blocks.length})</h4>
          <button
            className="add-block-btn"
            onClick={() => setShowAddPicker(!showAddPicker)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add
          </button>
        </div>

        {scene.blocks.length === 0 ? (
          <div className="empty-blocks">
            <p>No visual components yet</p>
            <button onClick={() => setShowAddPicker(true)}>
              Add your first component
            </button>
          </div>
        ) : (
          <div className="block-list">
            {scene.blocks.map((block, index) => (
              <div
                key={block.block_id}
                className={`block-item ${selectedBlockId === block.block_id ? 'selected' : ''} ${draggedIndex === index ? 'dragging' : ''} ${validationErrors[block.block_id] ? 'has-error' : ''}`}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                onClick={() => setSelectedBlockId(block.block_id)}
              >
                <div className="drag-handle">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="8" cy="6" r="2" />
                    <circle cx="16" cy="6" r="2" />
                    <circle cx="8" cy="12" r="2" />
                    <circle cx="16" cy="12" r="2" />
                    <circle cx="8" cy="18" r="2" />
                    <circle cx="16" cy="18" r="2" />
                  </svg>
                </div>
                <div className="block-info">
                  <span className="block-type">
                    {BLOCK_TYPE_LABELS[block.type] || block.type}
                  </span>
                  <span className="block-role">
                    {BLOCK_ROLE_LABELS[block.role_in_shot] || block.role_in_shot}
                  </span>
                </div>
                <div className="block-dominance">
                  {Array.from({ length: 5 }, (_, i) => (
                    <div
                      key={i}
                      className={`dominance-pip ${i < block.visual_dominance ? 'active' : ''}`}
                    />
                  ))}
                </div>
<button
                  className="delete-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteBlock(block.block_id);
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
                {validationErrors[block.block_id] && (
                  <div className="block-validation-error">
                    {validationErrors[block.block_id].slice(0, 2).map((err, i) => (
                      <span key={i}>{err}</span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Block Type Picker */}
      {showAddPicker && (
        <BlockTypePicker
          onSelect={handleAddBlock}
          onClose={() => setShowAddPicker(false)}
          sceneEnergy={scene.energy}
        />
      )}

      {/* Block Editor */}
      {selectedBlock && (
        <BlockEditor
          block={selectedBlock as LayerBlock}
          onChange={(updates: Partial<LayerBlock>) => handleUpdateBlock(selectedBlock.block_id, updates)}
          onClose={() => setSelectedBlockId(null)}
        />
      )}

      <style jsx>{`
        .block-composer {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .block-list-section {
          background: rgba(0, 0, 0, 0.2);
          border-radius: 12px;
          padding: 16px;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .section-header h4 {
          margin: 0;
          font-size: 14px;
          font-weight: 600;
        }

        .add-block-btn {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 6px 10px;
          background: #3b82f6;
          border: none;
          border-radius: 6px;
          color: #fff;
          font-size: 12px;
          cursor: pointer;
          transition: background 0.2s;
        }

        .add-block-btn:hover {
          background: #2563eb;
        }

        .empty-blocks {
          text-align: center;
          padding: 24px;
          color: #8e8e93;
        }

        .empty-blocks p {
          margin: 0 0 12px 0;
          font-size: 13px;
        }

        .empty-blocks button {
          padding: 8px 16px;
          background: transparent;
          border: 1px dashed rgba(255, 255, 255, 0.2);
          border-radius: 6px;
          color: #8e8e93;
          font-size: 12px;
          cursor: pointer;
        }

        .empty-blocks button:hover {
          color: #fafafa;
          border-color: rgba(255, 255, 255, 0.3);
        }

        .block-list {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .block-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 12px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .block-item:hover {
          background: rgba(255, 255, 255, 0.05);
        }

        .block-item.selected {
          background: rgba(59, 130, 246, 0.1);
          border-color: rgba(59, 130, 246, 0.3);
        }

        .block-item.has-error {
          border-color: rgba(239, 68, 68, 0.5);
        }

        .block-item.dragging {
          opacity: 0.5;
        }

        .drag-handle {
          color: #52525b;
          cursor: grab;
        }

        .drag-handle:active {
          cursor: grabbing;
        }

        .block-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .block-type {
          font-size: 13px;
          font-weight: 500;
        }

        .block-role {
          font-size: 10px;
          color: #8e8e93;
          text-transform: uppercase;
        }

        .block-dominance {
          display: flex;
          gap: 3px;
        }

        .dominance-pip {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.15);
        }

        .dominance-pip.active {
          background: #3b82f6;
        }

        .delete-btn {
          background: none;
          border: none;
          color: #71717a;
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
          opacity: 0;
          transition: all 0.2s;
        }

        .block-item:hover .delete-btn {
          opacity: 1;
        }

        .delete-btn:hover {
          color: #ef4444;
          background: rgba(239, 68, 68, 0.1);
        }

        .block-validation-error {
          display: flex;
          flex-direction: column;
          gap: 2px;
          padding: 6px 8px;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          border-radius: 6px;
          margin-top: 4px;
        }

        .block-validation-error span {
          font-size: 10px;
          color: #ef4444;
        }
      `}</style>
    </div>
  );
};
