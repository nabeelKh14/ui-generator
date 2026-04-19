// ============================================================
// DESIGN SYSTEM - Unified Export
// ============================================================
// This is the single source of truth for all design tokens.
// Import from here instead of individual files.

// Re-export visual style presets
export {
  visualStylePresets,
  selectOptimalComponent,
  recommendTransition,
} from "../presets/visualStylePresets";

export type {
  StylePreset,
  InformationType,
} from "../presets/visualStylePresets";

// Export design systems
export { designSystems } from "../styles/taste-engine";

// Re-export types for backward compatibility
export type { DesignSystem, DesignSystemId, SceneArchetype } from "../styles/taste-engine";
