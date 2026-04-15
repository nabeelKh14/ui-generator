import type { EnhancedScenePlan, CinematicInfographicSpec } from '../schemas/cinematicInfographicSchema';

// ============================================================================
// EDITABLE SCENE TYPES
// ============================================================================

export interface EditableScenePlan extends EnhancedScenePlan {
  visual_prompt: string;
  audio_prompt: string;
  ai_suggestions: AISuggestion[];
  user_modifications: ModificationLog[];
  is_modified: boolean;
  original_hash: string;
  color_overrides?: ColorOverrides;
  typography_override?: TypographyOverride;
  motion_override?: MotionOverride;
  layout_override?: LayoutOverride;
}

export interface ColorOverrides {
  primary?: string;
  accent?: string;
  background?: string;
  secondary?: string;
  text?: string;
}

export interface TypographyOverride {
  font?: 'default' | 'heading' | 'mono' | 'display';
  scale?: number;
  weight?: 'normal' | 'bold';
}

export interface MotionOverride {
  reduced?: boolean;
  speed?: number;
  easing?: string;
}

export interface LayoutOverride {
  template?: 'default' | 'centered' | 'left_heavy' | 'right_heavy' | 'full_bleed' | 'split';
}

// ============================================================================
// AI SUGGESTION TYPES
// ============================================================================

export interface AISuggestion {
  id: string;
  timestamp: number;
  prompt: string;
  model: string;
  changes: Partial<EditableScenePlan>;
  diff: ChangeDiff;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface ChangeDiff {
  fields: DiffField[];
}

export interface DiffField {
  field: string;
  label: string;
  oldValue: unknown;
  newValue: unknown;
}

export interface ModificationLog {
  timestamp: number;
  field: string;
  oldValue: unknown;
  newValue: unknown;
  source: 'user' | 'ai';
}

// ============================================================================
// SCENE SEQUENCE TYPES
// ============================================================================

export interface SceneSequence {
  sequence_id: string;
  name: string;
  narrative_role: string;
  energy_level: number;
  scene_ids: string[];
  start_time: number;
  end_time: number;
}

// ============================================================================
// EDITABLE SPEC TYPE
// ============================================================================

export interface EditableCinematicInfographicSpec extends CinematicInfographicSpec {
  sequences: SceneSequence[];
  editor_state: EditorState;
  version: string;
  scenes: EditableScenePlan[];
}

export interface EditorState {
  selected_scene_id: string | null;
  expanded_scene_id: string | null;
  sidebar_open: boolean;
  active_tab: 'script' | 'components' | 'design';
}

// ============================================================================
// VERSION HISTORY TYPES
// ============================================================================

export interface VersionSnapshot {
  id: string;
  timestamp: number;
  sceneId: string;
  field: string;
  oldValue: unknown;
  newValue: unknown;
  source: 'user' | 'ai';
  description: string;
}

export interface VersionHistoryState {
  undoStack: VersionSnapshot[];
  redoStack: VersionSnapshot[];
  maxHistory: number;
}

// ============================================================================
// AI PROMPT TYPES
// ============================================================================

export interface AIPrompt {
  id: string;
  label: string;
  prompt: string;
  icon: string;
  sceneTypes: string[];
  energyRange: [number, number];
  enabled: boolean;
  isCustom?: boolean;
}

export interface AIPromptLibrary {
  prompts: AIPrompt[];
  lastUpdated: number;
}

export interface SceneContext {
  previous?: EditableScenePlan;
  next?: EditableScenePlan;
  fullSpec?: EditableCinematicInfographicSpec;
}

// ============================================================================
// BLOCK SUGGESTION TYPES
// ============================================================================

export interface BlockSuggestion {
  type: string;
  confidence: number;
  reason: string;
  preview?: string;
}

// ============================================================================
// PARTIAL RENDER TYPES
// ============================================================================

export interface PartialRenderRequest {
  sceneId: string;
  scene: EditableScenePlan;
  audioSnippet?: AudioSnippet;
}

export interface AudioSnippet {
  startTime: number;
  endTime: number;
  script: string;
}

export interface PartialRenderResult {
  videoBlob: Blob;
  audioBlob?: Blob;
  duration: number;
}

// ============================================================================
// SCENE EDITOR STATE
// ============================================================================

export interface SceneEditorState {
  spec: EditableCinematicInfographicSpec | null;
  selectedSceneId: string | null;
  expandedSceneId: string | null;
  sidebarOpen: boolean;
  activeTab: 'script' | 'components' | 'design';
  previewMode: 'full' | 'scene';
  isPlaying: boolean;
  currentTime: number;
  versionHistory: VersionHistoryState;
  pendingSuggestion: AISuggestion | null;
}

// ============================================================================
// TRANSCRIPT TYPES
// ============================================================================

export interface TranscriptWord {
  start: number;
  end: number;
  text: string;
}

export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
  sceneId?: string;
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

export type BlockTypeSchema = 
  | 'chart_bar'
  | 'chart_sparkline'
  | 'chart_line'
  | 'chart_pie'
  | 'counter_number'
  | 'stat_burst'
  | 'data_card'
  | 'metric_card'
  | 'kinetic_typography'
  | 'staggered_text'
  | 'glitch_text'
  | 'editorial_news'
  | 'quote_pull'
  | 'timeline_sequence'
  | 'process_flow'
  | 'bento_grid'
  | 'split_screen'
  | 'globe_element'
  | 'map_element'
  | 'particle_explosion'
  | 'silk_background'
  | 'grainient'
  | 'magic_rings'
  | 'line_waves'
  | 'aurora_blur'
  | 'logo_loop'
  | 'typewriter'
  | 'custom';

export type NarrativeJob = 
  | 'hook'
  | 'context'
  | 'problem'
  | 'mechanism'
  | 'evidence'
  | 'comparison'
  | 'implication'
  | 'takeaway'
  | 'cta';

export type EnergyLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export type LayoutTemplate = 
  | 'default' 
  | 'centered' 
  | 'left_heavy' 
  | 'right_heavy' 
  | 'full_bleed' 
  | 'split';

// ============================================================================
// DEFAULT VALUES
// ============================================================================

export const DEFAULT_USER_PROMPTS: AIPrompt[] = [
  {
    id: 'brand_match',
    label: 'Match brand style',
    prompt: 'Ensure visuals match our brand guidelines while maintaining the core message.',
    icon: '🎨',
    sceneTypes: ['all'],
    energyRange: [1, 10],
    enabled: true,
  },
  {
    id: 'accessibility',
    label: 'Ensure accessibility',
    prompt: 'Ensure high contrast text, clear font sizes, and accessible color combinations.',
    icon: '♿',
    sceneTypes: ['all'],
    energyRange: [1, 10],
    enabled: true,
  },
  {
    id: 'mobile_first',
    label: 'Optimize for mobile',
    prompt: 'Simplify layout for smaller screens, larger touch targets, readable text.',
    icon: '📱',
    sceneTypes: ['all'],
    energyRange: [1, 10],
    enabled: false,
  },
];

export const NARRATIVE_JOB_NAMES: Record<NarrativeJob, string> = {
  hook: 'Opening Hook',
  context: 'Context Setting',
  problem: 'Problem Statement',
  mechanism: 'How It Works',
  evidence: 'Evidence',
  comparison: 'Comparison',
  implication: 'Implications',
  takeaway: 'Key Takeaway',
  cta: 'Call to Action',
};

export const ENERGY_COLORS: Record<EnergyLevel, string> = {
  1: '#6B7280',
  2: '#6B7280',
  3: '#9CA3AF',
  4: '#9CA3AF',
  5: '#F59E0B',
  6: '#F59E0B',
  7: '#EF4444',
  8: '#EF4444',
  9: '#DC2626',
  10: '#DC2626',
};
