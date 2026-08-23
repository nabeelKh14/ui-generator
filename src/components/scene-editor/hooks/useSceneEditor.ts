'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import type {
  EditableCinematicInfographicSpec,
  EditableScenePlan,
  SceneSequence,
  AISuggestion,
  EditorState,
  TranscriptWord,
} from '../../../types/scene-editor';
import { detectSceneSequences } from '../../../planner/sceneGroupingEngine';
import { SceneVersionManager, getVersionManager } from '../../../planner/sceneVersionManager';

interface UseSceneEditorOptions {
  initialSpec?: EditableCinematicInfographicSpec;
  transcript?: TranscriptWord[];
}

export function useSceneEditor(options: UseSceneEditorOptions = {}) {
  const [spec, setSpec] = useState<EditableCinematicInfographicSpec | null>(
    options.initialSpec || null
  );
  const [selectedSceneId, setSelectedSceneId] = useState<string | null>(null);
  const [expandedSceneId, setExpandedSceneId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'script' | 'components' | 'design'>('script');
  const [previewMode, setPreviewMode] = useState<'full' | 'scene'>('full');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [pendingSuggestion, setPendingSuggestion] = useState<AISuggestion | null>(null);
  const [isModified, setIsModified] = useState(false);

  const versionManager = useMemo(() => getVersionManager(), []);

  const sequences = useMemo(() => {
    if (!spec?.scenes) return [];
    return detectSceneSequences(spec.scenes);
  }, [spec]);

  const selectedScene = useMemo(() => {
    if (!spec?.scenes || !selectedSceneId) return null;
    return spec.scenes.find(s => s.scene_id === selectedSceneId) || null;
  }, [spec, selectedSceneId]);

  const selectedSceneContext = useMemo(() => {
    if (!spec?.scenes || !selectedSceneId) return null;
    const index = spec.scenes.findIndex(s => s.scene_id === selectedSceneId);
    return {
      previous: index > 0 ? spec.scenes[index - 1] : undefined,
      next: index < spec.scenes.length - 1 ? spec.scenes[index + 1] : undefined,
      fullSpec: spec,
    };
  }, [spec, selectedSceneId]);

  const updateScene = useCallback(
    (sceneId: string, updates: Partial<EditableScenePlan>, recordHistory = true) => {
      setSpec(prev => {
        if (!prev) return prev;
        
        const sceneIndex = prev.scenes.findIndex(s => s.scene_id === sceneId);
        if (sceneIndex === -1) return prev;

        const oldScene = prev.scenes[sceneIndex];

        if (recordHistory) {
          Object.entries(updates).forEach(([field, newValue]) => {
            versionManager.recordChange(
              sceneId,
              field,
              (oldScene as unknown as Record<string, unknown>)?.[field],
              newValue,
              'user'
            );
          });
        }

        const newScenes = [...prev.scenes];
        newScenes[sceneIndex] = {
          ...oldScene,
          ...updates,
          is_modified: true,
        } as any;

        return {
          ...prev,
          scenes: newScenes as any,
        } as any;
      });
      setIsModified(true);
    },
    [versionManager]
  );

  const updateSceneWithValues = useCallback(
    (
      sceneId: string,
      changes: Array<{ field: string; oldValue: unknown; newValue: unknown }>,
      source: 'user' | 'ai' = 'user'
    ) => {
      setSpec(prev => {
        if (!prev) return prev;

        const sceneIndex = prev.scenes.findIndex(s => s.scene_id === sceneId);
        if (sceneIndex === -1) return prev;

        const oldScene = prev.scenes[sceneIndex];

        versionManager.recordMultipleChanges(sceneId, changes, source);

        const updates: Partial<EditableScenePlan> = {};
        changes.forEach(c => {
          (updates as Record<string, unknown>)[c.field] = c.newValue;
        });

        const newScenes = [...prev.scenes];
        newScenes[sceneIndex] = {
          ...oldScene,
          ...updates,
          is_modified: true,
        } as any;

        return {
          ...prev,
          scenes: newScenes as any,
        } as any;
      });
      setIsModified(true);
    },
    [versionManager]
  );

  const applyAISuggestion = useCallback((suggestion: AISuggestion) => {
    if (!suggestion.scene_id) return;

    const changes = suggestion.diff.fields.map(f => ({
      field: f.field,
      oldValue: f.oldValue,
      newValue: f.newValue,
    }));

    updateSceneWithValues(suggestion.scene_id, changes, 'ai');
    setPendingSuggestion(null);
  }, [updateSceneWithValues]);

  const rejectAISuggestion = useCallback(() => {
    setPendingSuggestion(null);
  }, []);

  const selectScene = useCallback(
    (sceneId: string) => {
      setSelectedSceneId(sceneId);
      setSidebarOpen(true);
      setPreviewMode('scene');
    },
    []
  );

  const deselectScene = useCallback(() => {
    setSelectedSceneId(null);
    setSidebarOpen(false);
    setPreviewMode('full');
  }, []);

  const undo = useCallback(() => {
    const snapshot = versionManager.undo();
    if (snapshot) {
      setSpec(prev => {
        if (!prev) return prev;
        const sceneIndex = prev.scenes.findIndex(s => s.scene_id === snapshot.sceneId);
        if (sceneIndex === -1) return prev;

        const newScenes = [...prev.scenes];
        newScenes[sceneIndex] = {
          ...newScenes[sceneIndex],
          [(snapshot as { field: string }).field]: snapshot.oldValue,
        };

        return { ...prev, scenes: newScenes };
      });
    }
  }, [versionManager]);

  const redo = useCallback(() => {
    const snapshot = versionManager.redo();
    if (snapshot) {
      setSpec(prev => {
        if (!prev) return prev;
        const sceneIndex = prev.scenes.findIndex(s => s.scene_id === snapshot.sceneId);
        if (sceneIndex === -1) return prev;

        const newScenes = [...prev.scenes];
        newScenes[sceneIndex] = {
          ...newScenes[sceneIndex],
          [(snapshot as { field: string }).field]: snapshot.newValue,
        };

        return { ...prev, scenes: newScenes };
      });
    }
  }, [versionManager]);

  const reorderScenes = useCallback(
    (fromIndex: number, toIndex: number) => {
      setSpec(prev => {
        if (!prev) return prev;
        const newScenes = [...prev.scenes];
        const [removed] = newScenes.splice(fromIndex, 1);
        newScenes.splice(toIndex, 0, removed);

        let currentTime = 0;
        const updatedScenes = newScenes.map(scene => {
          const updated = {
            ...scene,
            start_time: currentTime,
            end_time: currentTime + scene.duration,
          };
          currentTime += scene.duration;
          return updated;
        });

        return { ...prev, scenes: updatedScenes };
      });
      setIsModified(true);
    },
    []
  );

  const addBlock = useCallback(
    (sceneId: string, block: EditableScenePlan['blocks'][0]) => {
      updateScene(sceneId, {
        blocks: [...(selectedScene?.blocks || []), block],
      });
    },
    [selectedScene, updateScene]
  );

  const removeBlock = useCallback(
    (sceneId: string, blockId: string) => {
      updateScene(sceneId, {
        blocks: (selectedScene?.blocks || []).filter(b => b.block_id !== blockId),
      });
    },
    [selectedScene, updateScene]
  );

  const reorderBlocks = useCallback(
    (sceneId: string, fromIndex: number, toIndex: number) => {
      const blocks = [...(selectedScene?.blocks || [])];
      const [removed] = blocks.splice(fromIndex, 1);
      blocks.splice(toIndex, 0, removed);
      updateScene(sceneId, { blocks });
    },
    [selectedScene, updateScene]
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        if (e.shiftKey) {
          e.preventDefault();
          redo();
        } else {
          e.preventDefault();
          undo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  return {
    spec,
    setSpec,
    sequences,
    selectedScene,
    selectedSceneContext,
    selectedSceneId,
    expandedSceneId,
    setExpandedSceneId,
    sidebarOpen,
    setSidebarOpen,
    activeTab,
    setActiveTab,
    previewMode,
    setPreviewMode,
    isPlaying,
    setIsPlaying,
    currentTime,
    setCurrentTime,
    pendingSuggestion,
    setPendingSuggestion,
    isModified,
    canUndo: versionManager.canUndo(),
    canRedo: versionManager.canRedo(),
    updateScene,
    updateSceneWithValues,
    applyAISuggestion,
    rejectAISuggestion,
    selectScene,
    deselectScene,
    undo,
    redo,
    reorderScenes,
    addBlock,
    removeBlock,
    reorderBlocks,
    versionHistory: versionManager.getFullHistory(),
    getSceneHistory: versionManager.getSceneHistory.bind(versionManager),
  };
}

export type SceneEditorReturn = ReturnType<typeof useSceneEditor>;
