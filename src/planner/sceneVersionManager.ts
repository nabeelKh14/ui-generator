import type { VersionSnapshot, VersionHistoryState } from '../types/scene-editor';

const STORAGE_KEY = 'scene_editor_version_history';
const MAX_HISTORY = 50;

export class SceneVersionManager {
  private undoStack: VersionSnapshot[] = [];
  private redoStack: VersionSnapshot[] = [];

  constructor() {
    this.load();
  }

  private load(): void {
    if (typeof window === 'undefined') return;
    
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data = JSON.parse(stored);
        this.undoStack = data.undoStack || [];
        this.redoStack = data.redoStack || [];
      }
    } catch (e) {
      console.error('Failed to load version history:', e);
    }
  }

  private save(): void {
    if (typeof window === 'undefined') return;
    
    try {
      const data = {
        undoStack: this.undoStack.slice(-MAX_HISTORY),
        redoStack: this.redoStack.slice(-MAX_HISTORY),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save version history:', e);
    }
  }

  recordChange(
    sceneId: string,
    field: string,
    oldValue: unknown,
    newValue: unknown,
    source: 'user' | 'ai',
    description?: string
  ): void {
    if (this.deepEqual(oldValue, newValue)) return;

    const snapshot: VersionSnapshot = {
      id: `v_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      sceneId,
      field,
      oldValue: this.deepClone(oldValue),
      newValue: this.deepClone(newValue),
      source,
      description: description || `${field} changed`,
    };

    this.undoStack.push(snapshot);
    this.redoStack = [];

    if (this.undoStack.length > MAX_HISTORY) {
      this.undoStack.shift();
    }

    this.save();
  }

  recordMultipleChanges(
    sceneId: string,
    changes: Array<{ field: string; oldValue: unknown; newValue: unknown; description?: string }>,
    source: 'user' | 'ai'
  ): void {
    changes.forEach(change => {
      this.recordChange(sceneId, change.field, change.oldValue, change.newValue, source, change.description);
    });
  }

  undo(): VersionSnapshot | null {
    const snapshot = this.undoStack.pop();
    if (snapshot) {
      this.redoStack.push(snapshot);
      this.save();
      return snapshot;
    }
    return null;
  }

  redo(): VersionSnapshot | null {
    const snapshot = this.redoStack.pop();
    if (snapshot) {
      this.undoStack.push(snapshot);
      this.save();
      return snapshot;
    }
    return null;
  }

  canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  getSceneHistory(sceneId: string): VersionSnapshot[] {
    return this.undoStack
      .filter(s => s.sceneId === sceneId)
      .sort((a, b) => b.timestamp - a.timestamp);
  }

  getFullHistory(): VersionSnapshot[] {
    return [...this.undoStack].sort((a, b) => b.timestamp - a.timestamp);
  }

  getHistoryState(): VersionHistoryState {
    return {
      undoStack: [...this.undoStack],
      redoStack: [...this.redoStack],
      maxHistory: MAX_HISTORY,
    };
  }

  clear(): void {
    this.undoStack = [];
    this.redoStack = [];
    this.save();
  }

  clearSceneHistory(sceneId: string): void {
    this.undoStack = this.undoStack.filter(s => s.sceneId !== sceneId);
    this.redoStack = this.redoStack.filter(s => s.sceneId !== sceneId);
    this.save();
  }

  private deepEqual(a: unknown, b: unknown): boolean {
    if (a === b) return true;
    if (typeof a !== typeof b) return false;
    if (a === null || b === null) return a === b;
    
    if (typeof a === 'object' && typeof b === 'object') {
      const aObj = a as Record<string, unknown>;
      const bObj = b as Record<string, unknown>;
      
      const aKeys = Object.keys(aObj);
      const bKeys = Object.keys(bObj);
      
      if (aKeys.length !== bKeys.length) return false;
      
      for (const key of aKeys) {
        if (!this.deepEqual(aObj[key], bObj[key])) return false;
      }
      
      return true;
    }
    
    return false;
  }

  private deepClone<T>(obj: T): T {
    if (obj === null || typeof obj !== 'object') return obj;
    if (Array.isArray(obj)) return obj.map(item => this.deepClone(item)) as T;
    
    const clone: Record<string, unknown> = {};
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        clone[key] = this.deepClone((obj as Record<string, unknown>)[key]);
      }
    }
    return clone as T;
  }
}

let versionManagerInstance: SceneVersionManager | null = null;

export function getVersionManager(): SceneVersionManager {
  if (!versionManagerInstance) {
    versionManagerInstance = new SceneVersionManager();
  }
  return versionManagerInstance;
}

export function generateDiff(
  oldValue: unknown,
  newValue: unknown,
  field: string
): { field: string; label: string; oldValue: unknown; newValue: unknown }[] {
  const diffs: { field: string; label: string; oldValue: unknown; newValue: unknown }[] = [];
  
  const formatLabel = (f: string): string => {
    return f
      .replace(/_/g, ' ')
      .replace(/([A-Z])/g, ' $1')
      .trim()
      .toLowerCase()
      .replace(/^\w/, c => c.toUpperCase());
  };

  const deepEqualCheck = (a: unknown, b: unknown): boolean => {
    if (a === b) return true;
    if (typeof a !== typeof b) return false;
    if (a === null || b === null) return a === b;
    
    if (typeof a === 'object' && typeof b === 'object') {
      const aObj = a as Record<string, unknown>;
      const bObj = b as Record<string, unknown>;
      
      const aKeys = Object.keys(aObj);
      const bKeys = Object.keys(bObj);
      
      if (aKeys.length !== bKeys.length) return false;
      
      for (const key of aKeys) {
        if (!deepEqualCheck(aObj[key], bObj[key])) return false;
      }
      
      return true;
    }
    
    return false;
  };

  if (Array.isArray(oldValue) && Array.isArray(newValue)) {
    if (oldValue.length !== newValue.length) {
      diffs.push({
        field,
        label: formatLabel(field),
        oldValue: `Array (${oldValue.length} items)`,
        newValue: `Array (${newValue.length} items)`,
      });
    }
  } else if (typeof oldValue === 'object' && typeof newValue === 'object') {
    const allKeys = new Set([
      ...Object.keys(oldValue || {}),
      ...Object.keys(newValue || {}),
    ]);
    
    for (const key of allKeys) {
      const oldVal = (oldValue as Record<string, unknown>)?.[key];
      const newVal = (newValue as Record<string, unknown>)?.[key];
      
      if (!deepEqualCheck(oldVal, newVal)) {
        diffs.push(...generateDiff(oldVal, newVal, `${field}.${key}`));
      }
    }
  } else if (!deepEqualCheck(oldValue, newValue)) {
    diffs.push({
      field,
      label: formatLabel(field),
      oldValue,
      newValue,
    });
  }
  
  return diffs;
}
