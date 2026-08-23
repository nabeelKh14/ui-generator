'use client';

import React, { useState, useCallback } from 'react';
import type {
  EditableCinematicInfographicSpec,
  EditableScenePlan,
  TranscriptWord,
  ModificationLog,
  VersionSnapshot,
} from '../../types/scene-editor';
import { useSceneEditor } from './hooks/useSceneEditor';
import { SceneTimeline } from './SceneTimeline';
import { SceneSidebar } from './SceneSidebar';
import { VideoPreview } from './VideoPreview';
import { DiffModal } from './DiffModal';
import { AIReplanModal } from './AIReplanModal';

interface SceneEditorProps {
  spec: EditableCinematicInfographicSpec;
  transcript: TranscriptWord[];
  audioFile: string;
  onSpecChange: (spec: EditableCinematicInfographicSpec) => void;
  onFinalize: (spec: EditableCinematicInfographicSpec) => void;
  onCancel: () => void;
}

export const SceneEditor: React.FC<SceneEditorProps> = ({
  spec: initialSpec,
  transcript,
  audioFile,
  onSpecChange,
  onFinalize,
  onCancel,
}) => {
  const [showAIModal, setShowAIModal] = useState(false);
  const [showVersionHistory, setShowVersionHistory] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const {
    spec,
    setSpec,
    sequences,
    selectedScene,
    selectedSceneContext,
    selectedSceneId,
    sidebarOpen,
    activeTab,
    setActiveTab,
    previewMode,
    setPreviewMode,
    pendingSuggestion,
    setPendingSuggestion,
    isModified,
    canUndo,
    canRedo,
    updateScene,
    updateSceneWithValues,
    applyAISuggestion,
    rejectAISuggestion,
    selectScene,
    deselectScene,
    undo,
    redo,
    versionHistory,
    getSceneHistory,
  } = useSceneEditor({ initialSpec });

  const handleSpecChange = useCallback(
    (newSpec: EditableCinematicInfographicSpec) => {
      setSpec(newSpec);
      onSpecChange(newSpec);
    },
    [setSpec, onSpecChange]
  );

  const handleSceneUpdate = useCallback(
    (sceneId: string, updates: Partial<EditableScenePlan>) => {
      if (!spec) return;
      updateScene(sceneId, updates);

      const sceneIndex = spec.scenes.findIndex(s => s.scene_id === sceneId);
      const hasDurationChange = 'duration' in updates || 'end_time' in updates;

      const updatedScenes = spec.scenes.map(s =>
        s.scene_id === sceneId ? { ...s, ...updates } : s
      );

      if (hasDurationChange && sceneIndex >= 0) {
        const changedScene = updatedScenes[sceneIndex];
        const timeOffset = changedScene.end_time - (spec.scenes[sceneIndex]?.end_time || 0);
        
        for (let i = sceneIndex + 1; i < updatedScenes.length; i++) {
          updatedScenes[i] = {
            ...updatedScenes[i],
            start_time: updatedScenes[i].start_time + timeOffset,
            end_time: updatedScenes[i].end_time + timeOffset,
          };
        }
      }

      const updatedSpec = {
        ...spec,
        scenes: updatedScenes,
      } as EditableCinematicInfographicSpec;
      onSpecChange(updatedSpec);
    },
    [spec, updateScene, onSpecChange]
  );

  const handleSceneReplan = useCallback(
    async (sceneId: string, visualPrompt: string, audioPrompt: string) => {
      setIsGenerating(true);
      try {
        const scene = spec?.scenes.find(s => s.scene_id === sceneId);
        if (!scene) return;

        const res = await fetch('/api/replan-scene', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            scene_id: sceneId,
            visual_prompt: visualPrompt,
            audio_prompt: audioPrompt,
            transcript,
            scene_context: selectedSceneContext,
          }),
        });

        if (!res.ok) throw new Error('Failed to generate suggestions');

        const data = await res.json();
        setPendingSuggestion({
          id: `suggestion_${Date.now()}`,
          timestamp: Date.now(),
          prompt: visualPrompt,
          model: 'gemini-3.1-pro-preview',
          scene_id: scene.scene_id,
          changes: data.scene,
          diff: data.diff,
          status: 'pending',
        });
      } catch (error) {
        console.error('Error generating AI suggestions:', error);
      } finally {
        setIsGenerating(false);
      }
    },
    [spec, transcript, selectedSceneContext, setPendingSuggestion]
  );

  const handleDiffAccept = useCallback(() => {
    if (!pendingSuggestion) return;

    if (!pendingSuggestion.diff?.fields || !Array.isArray(pendingSuggestion.diff.fields)) {
      setPendingSuggestion(null);
      return;
    }

    const changes = pendingSuggestion.diff.fields.map(f => ({
      field: f.field,
      oldValue: f.oldValue,
      newValue: f.newValue,
    }));

    updateSceneWithValues(pendingSuggestion.scene_id, changes, 'ai');
    setPendingSuggestion(null);
  }, [pendingSuggestion, updateSceneWithValues]);

  const handleDiffReject = useCallback(() => {
    setPendingSuggestion(null);
  }, []);

  const handleFinalize = useCallback(() => {
    if (spec) {
      onFinalize(spec);
    }
  }, [spec, onFinalize]);

  if (!spec) {
    return (
      <div className="scene-editor-loading">
        <div className="spinner" />
        <p>Loading scene editor...</p>
      </div>
    );
  }

  return (
    <div className="scene-editor">
      {/* Header */}
      <div className="scene-editor-header">
        <div className="header-left">
          <h2>Scene Control</h2>
          <span className="scene-count">
            {spec.scenes.length} scenes • {sequences.length} sequences
          </span>
          {isModified && <span className="modified-badge">Modified</span>}
        </div>

        <div className="header-actions">
          <button
            className="btn-icon"
            onClick={() => setShowVersionHistory(!showVersionHistory)}
            title="Version History"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12,6 12,12 16,14" />
            </svg>
          </button>

          <button
            className="btn-icon"
            onClick={undo}
            disabled={!canUndo}
            title="Undo (⌘Z)"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 10h10a5 5 0 0 1 5 5v2" />
              <polyline points="3,10 7,6" />
              <polyline points="3,10 7,14" />
            </svg>
          </button>

          <button
            className="btn-icon"
            onClick={redo}
            disabled={!canRedo}
            title="Redo (⌘⇧Z)"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 10H11a5 5 0 0 0 -5 5v2" />
              <polyline points="21,10 17,6" />
              <polyline points="21,10 17,14" />
            </svg>
          </button>

          <div className="header-divider" />

          <button className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>

          <button className="btn-primary" onClick={handleFinalize}>
            Continue to Render
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="scene-editor-content">
        {/* Video Preview */}
        <div className="preview-area">
          <VideoPreview
            mode={previewMode}
            audioFile={audioFile}
            selectedSceneId={selectedSceneId}
            spec={spec as any}
            transcript={transcript}
          />
        </div>

        {/* Timeline */}
        <div className="timeline-area">
          <SceneTimeline
            sequences={sequences}
            scenes={spec.scenes}
            selectedSceneId={selectedSceneId}
            onSceneSelect={selectScene}
            previewMode={previewMode}
            onPreviewModeChange={setPreviewMode}
          />
        </div>

        {/* Sidebar */}
        {sidebarOpen && selectedScene && (
          <SceneSidebar
            scene={selectedScene}
            sceneContext={selectedSceneContext}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onChange={(updates) => handleSceneUpdate(selectedScene.scene_id, updates)}
            onAIReplan={(visualPrompt, audioPrompt) =>
              handleSceneReplan(selectedScene.scene_id, visualPrompt, audioPrompt)
            }
            onClose={deselectScene}
            isGenerating={isGenerating}
          />
        )}
      </div>

      {/* Version History Panel */}
      {showVersionHistory && (
        <VersionHistoryPanel
          history={versionHistory}
          getSceneHistory={getSceneHistory}
          onClose={() => setShowVersionHistory(false)}
        />
      )}

      {/* Diff Modal */}
      {pendingSuggestion && (
        <DiffModal
          diff={pendingSuggestion.diff}
          onAccept={handleDiffAccept}
          onReject={handleDiffReject}
        />
      )}

      {/* AI Replan Modal */}
      {showAIModal && selectedScene && (
        <AIReplanModal
          scene={selectedScene}
          sceneContext={selectedSceneContext}
          onClose={() => setShowAIModal(false)}
          onSubmit={(visualPrompt, audioPrompt) => {
            handleSceneReplan(selectedScene.scene_id, visualPrompt, audioPrompt);
            setShowAIModal(false);
          }}
        />
      )}

      <style jsx>{`
        .scene-editor {
          display: flex;
          flex-direction: column;
          height: 100%;
          background: #0a0a0f;
          color: #fafafa;
        }

        .scene-editor-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 24px;
          background: #141418;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .header-left h2 {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
        }

        .scene-count {
          color: #8e8e93;
          font-size: 14px;
        }

        .modified-badge {
          background: #f59e0b;
          color: #000;
          padding: 2px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 600;
        }

        .header-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .header-divider {
          width: 1px;
          height: 24px;
          background: rgba(255, 255, 255, 0.1);
          margin: 0 8px;
        }

        .btn-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          color: #fafafa;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-icon:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.1);
        }

        .btn-icon:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .btn-secondary {
          padding: 8px 16px;
          background: transparent;
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 8px;
          color: #fafafa;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-secondary:hover {
          background: rgba(255, 255, 255, 0.1);
        }

        .btn-primary {
          padding: 8px 16px;
          background: #3b82f6;
          border: none;
          border-radius: 8px;
          color: #fff;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-primary:hover {
          background: #2563eb;
        }

        .scene-editor-content {
          display: flex;
          flex: 1;
          overflow: hidden;
        }

        .preview-area {
          flex: 1;
          display: flex;
          flex-direction: column;
          border-right: 1px solid rgba(255, 255, 255, 0.08);
        }

        .timeline-area {
          flex: 1;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .scene-editor-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          gap: 16px;
          color: #8e8e93;
        }

        .spinner {
          width: 32px;
          height: 32px;
          border: 3px solid rgba(255, 255, 255, 0.1);
          border-top-color: #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
};

const VersionHistoryPanel: React.FC<{
  history: VersionSnapshot[];
  getSceneHistory: (sceneId: string) => VersionSnapshot[];
  onClose: () => void;
}> = ({ history, onClose }) => {
  return (
    <div className="version-history-overlay">
      <div className="version-history-panel">
        <div className="panel-header">
          <h3>Version History</h3>
          <button onClick={onClose}>×</button>
        </div>
        <div className="panel-content">
          {history.length === 0 ? (
            <p className="empty-state">No changes recorded yet</p>
          ) : (
            <ul className="history-list">
              {history.map((item, i) => (
                <li key={item.id} className={`history-item ${item.source}`}>
                  <span className="history-icon">
                    {item.source === 'ai' ? '✨' : '✏️'}
                  </span>
                  <div className="history-info">
                    <span className="history-desc">{item.description}</span>
                    <span className="history-meta">
                      Scene {item.sceneId} • {new Date(item.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <style jsx>{`
        .version-history-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          justify-content: flex-end;
          z-index: 1000;
        }

        .version-history-panel {
          width: 400px;
          height: 100%;
          background: #141418;
          border-left: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          flex-direction: column;
        }

        .panel-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .panel-header h3 {
          margin: 0;
          font-size: 16px;
        }

        .panel-header button {
          background: none;
          border: none;
          color: #8e8e93;
          font-size: 24px;
          cursor: pointer;
        }

        .panel-content {
          flex: 1;
          overflow-y: auto;
          padding: 16px;
        }

        .empty-state {
          color: #8e8e93;
          text-align: center;
          padding: 32px;
        }

        .history-list {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .history-item {
          display: flex;
          gap: 12px;
          padding: 12px;
          border-radius: 8px;
          margin-bottom: 8px;
          background: rgba(255, 255, 255, 0.03);
        }

        .history-icon {
          font-size: 16px;
        }

        .history-info {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .history-desc {
          font-size: 14px;
        }

        .history-meta {
          font-size: 12px;
          color: #8e8e93;
        }
      `}</style>
    </div>
  );
};
