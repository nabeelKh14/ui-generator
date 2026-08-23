// ============================================================
// SCENE EDITOR DESIGN DEFAULTS
// ============================================================
// Centralized default values for scene-level overrides.
// These are used as fallbacks when no override is specified.

export const SCENE_COLOR_DEFAULTS = {
  primary: '#3b82f6',
  accent: '#10b981',
  secondary: '#8b5cf6',
  background: '#0a0a0f',
  text: '#fafafa',
} as const;

export const SCENE_TYPOGRAPHY_DEFAULTS = {
  font: 'default' as const,
  scale: 1,
  weight: 'normal' as const,
};

export const SCENE_MOTION_DEFAULTS = {
  reduced: false,
  speed: 1,
  easing: 'ease-out',
};

export const EASING_OPTIONS = [
  { value: 'linear', label: 'Linear' },
  { value: 'ease-in', label: 'Ease In' },
  { value: 'ease-out', label: 'Ease Out' },
  { value: 'ease-in-out', label: 'Ease In-Out' },
  { value: 'ease-in-out-back', label: 'Back' },
  { value: 'spring', label: 'Spring' },
  { value: 'elastic', label: 'Elastic' },
] as const;

export const SCENE_LAYOUT_DEFAULTS = {
  template: 'default' as const,
};

export type SceneColorKey = keyof typeof SCENE_COLOR_DEFAULTS;
export type SceneTypographyKey = keyof typeof SCENE_TYPOGRAPHY_DEFAULTS;
export type SceneMotionKey = keyof typeof SCENE_MOTION_DEFAULTS;
export type SceneLayoutKey = keyof typeof SCENE_LAYOUT_DEFAULTS;

export const getSceneColor = (key: SceneColorKey, overrides?: Record<string, string>): string => {
  return overrides?.[key] ?? SCENE_COLOR_DEFAULTS[key];
};

export const getAllSceneColors = (overrides?: Record<string, string>): Record<SceneColorKey, string> => {
  return {
    primary: getSceneColor('primary', overrides),
    accent: getSceneColor('accent', overrides),
    background: getSceneColor('background', overrides),
    text: getSceneColor('text', overrides),
    secondary: getSceneColor('secondary', overrides),
  };
};

export const isValidHexColor = (value: string | undefined): boolean => {
  if (!value || value === '') return true;
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(value);
};

export const normalizeHexColor = (value: string): string => {
  if (!value) return value;
  let hex = value.trim().toLowerCase();
  if (!hex.startsWith('#')) hex = '#' + hex;
  if (hex.length === 4) {
    hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
  }
  return hex;
};