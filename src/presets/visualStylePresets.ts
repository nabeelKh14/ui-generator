export interface StylePreset {
  palette: {
    background: string;
    primary: string;
    secondary: string;
    accents: string[];
  };
  typography: {
    heading: string;
    body: string;
    style: string;
  };
  motion_style: string;
  transition_style: string;
  chart_style: string;
  shape_language: string;
  texture_usage: string;
  ui_treatment: string;
  policy_3d: "avoid" | "accent_only" | "hero_moments" | "everywhere";
  caption_style: "minimal_bottom" | "bold_center" | "typewriter_box" | "floating_pill_dynamic";
  emphasis_style: "color_highlight" | "scale_pop" | "glow_effect";
}

export function getStylePreset(name: string = 'data-documentary'): StylePreset {
  return visualStylePresets[name] || visualStylePresets['data-documentary'];
}

export type InformationType = 
  | "comparison"
  | "timeline"
  | "process"
  | "metric"
  | "geographic"
  | "list"
  | "hierarchy"
  | "quote"
  | "code"
  | "definition"
  | "custom"
  | "sequence"
  | "statistic"
  | "emotional_emphasis"
  | "abstract_concept";

export function selectOptimalComponent(infoType: InformationType, _priority: number, _duration: number): string {
  const componentMap: Record<InformationType, string> = {
    comparison: 'SideBySide',
    timeline: 'Timeline',
    process: 'ProcessFlow',
    metric: 'MetricCard',
    geographic: 'Map',
    list: 'BulletPoints',
    hierarchy: 'OrgChart',
    quote: 'QuoteCard',
    code: 'CodeBlock',
    definition: 'DefinitionList',
    custom: 'CustomVisual',
    sequence: 'Sequence',
    statistic: 'MetricCard',
    emotional_emphasis: 'TitleCard',
    abstract_concept: 'CustomVisual'
  };
  return componentMap[infoType] || 'CustomVisual';
}

export function recommendTransition(index: number, total: number): { in: string; out: string } {
  if (index === 0) return { in: 'fade', out: 'dissolve' };
  if (index === total - 1) return { in: 'dissolve', out: 'fade' };
  return { in: 'dissolve', out: 'dissolve' };
}

export const visualStylePresets: Record<string, StylePreset> = {
  bloomberg_terminal: {
    palette: { background: "#000000", primary: "#ff6600", secondary: "#ffffff", accents: ["#00ff00", "#ff0000"] },
    typography: { heading: "JetBrains Mono", body: "Inter", style: "uppercase-heavy" },
    motion_style: "snappy_springs",
    transition_style: "hard_cuts_and_glitches",
    chart_style: "neon_lines_on_dark_grid",
    shape_language: "sharp_edges",
    texture_usage: "subtle_crt_scanlines",
    ui_treatment: "retro_terminal",
    policy_3d: "avoid",
    caption_style: "typewriter_box",
    emphasis_style: "color_highlight"
  },
  apple_keynote: {
    palette: { background: "#f5f5f7", primary: "#1d1d1f", secondary: "#86868b", accents: ["#0071e3"] },
    typography: { heading: "SF Pro Display", body: "SF Pro Text", style: "minimal_clean" },
    motion_style: "smooth_ease_in_out",
    transition_style: "fluid_morphs_and_soft_fades",
    chart_style: "soft_gradients_rounded_corners",
    shape_language: "rounded_rectangles",
    texture_usage: "frosted_glass",
    ui_treatment: "modern_macos",
    policy_3d: "hero_moments",
    caption_style: "minimal_bottom",
    emphasis_style: "scale_pop"
  },
  vox_editorial: {
    palette: { background: "#fffdf2", primary: "#2b2b2b", secondary: "#fce205", accents: ["#ff3366", "#00c4cc"] },
    typography: { heading: "Balto", body: "Georgia", style: "bold_editorial" },
    motion_style: "dynamic_bounce",
    transition_style: "paper_tears_and_swipes",
    chart_style: "hand_drawn_annotated",
    shape_language: "organic_cutouts",
    texture_usage: "halftone_paper",
    ui_treatment: "magazine_layout",
    policy_3d: "accent_only",
    caption_style: "bold_center",
    emphasis_style: "color_highlight"
  },
  dark_premium_data: {
    palette: { background: "#0a0a0c", primary: "#ffffff", secondary: "#8f9098", accents: ["#4f46e5", "#ec4899"] },
    typography: { heading: "Oswald", body: "Inter", style: "cinematic_spacing" },
    motion_style: "slow_parallax_drift",
    transition_style: "optical_crossfades",
    chart_style: "glowing_data_points_3d",
    shape_language: "geometric_minimalism",
    texture_usage: "subtle_film_grain",
    ui_treatment: "holographic_hud",
    policy_3d: "hero_moments",
    caption_style: "minimal_bottom",
    emphasis_style: "glow_effect"
  },
  figma_modern: {
    palette: { background: "#f8f9fa", primary: "#111827", secondary: "#6b7280", accents: ["#18A0FB", "#A259FF", "#F24E1E", "#1BC47D"] },
    typography: { heading: "Inter Tight", body: "Inter", style: "ui_focused_premium" },
    motion_style: "snappy_springs_with_overshoot",
    transition_style: "fluid_spatial_morph",
    chart_style: "glassmorphism_3d_gradient",
    shape_language: "squircles_and_nested_radii",
    texture_usage: "subtle_dot_grid_with_blur",
    ui_treatment: "layered_glassmorphism_cards",
    policy_3d: "hero_moments",
    caption_style: "floating_pill_dynamic",
    emphasis_style: "glow_effect"
  },
  futuristic_ai: {
    palette: { background: "#02040a", primary: "#e6edf3", secondary: "#8b949e", accents: ["#58a6ff", "#79c0ff", "#d2a8ff"] },
    typography: { heading: "Space Grotesk", body: "Mona Sans", style: "monospaced_tech" },
    motion_style: "linear_technical",
    transition_style: "fluid_morph",
    chart_style: "neon_wireframe",
    shape_language: "sharp_edges",
    texture_usage: "grid_overlay",
    ui_treatment: "dark_mode_glass",
    policy_3d: "everywhere",
    caption_style: "typewriter_box",
    emphasis_style: "glow_effect"
  },
  vox_professional: {
    palette: { background: "#ffffff", primary: "#1a1a1a", secondary: "#6b7280", accents: ["#2563eb", "#059669"] },
    typography: { heading: "Sora", body: "Inter", style: "modern_professional" },
    motion_style: "smooth_ease",
    transition_style: "clean_fades",
    chart_style: "corporate_clean",
    shape_language: "rounded_sharp",
    texture_usage: "subtle_noise",
    ui_treatment: "modern_cards",
    policy_3d: "hero_moments",
    caption_style: "minimal_bottom",
    emphasis_style: "scale_pop"
  },
  startup_launch: {
    palette: { background: "#0f0f0f", primary: "#f9fafb", secondary: "#9ca3af", accents: ["#8b5cf6", "#06b6d4", "#f59e0b"] },
    typography: { heading: "Cabinet Grotesk", body: "Inter", style: "geometric_modern" },
    motion_style: "bouncy_springs",
    transition_style: "scale_and_blur",
    chart_style: "gradient_3d",
    shape_language: "liquid_blobs",
    texture_usage: "soft_grain",
    ui_treatment: "glassmorphism",
    policy_3d: "hero_moments",
    caption_style: "floating_pill_dynamic",
    emphasis_style: "glow_effect"
  },
  consulting_infographic: {
    palette: { background: "#f8f9fa", primary: "#212529", secondary: "#6c757d", accents: ["#0d6efd", "#198754"] },
    typography: { heading: "Merriweather", body: "Open Sans", style: "classic_serif" },
    motion_style: "ease_smooth",
    transition_style: "fade_wipe",
    chart_style: "minimal_lines",
    shape_language: "organic_fluid",
    texture_usage: "none",
    ui_treatment: "mac_os_realistic",
    policy_3d: "avoid",
    caption_style: "minimal_bottom",
    emphasis_style: "color_highlight"
  },
  gay_ishaan: {
    palette: { 
      background: "#080808", 
      primary: "#F0EDE6", 
      secondary: "#555555", 
      accents: ["#E3120B", "#0033FF", "#4DFF6E", "#FF4D4D"] 
    },
    typography: { heading: "Syne", body: "Syne", style: "high_contrast_broadcast" },
    motion_style: "dash_and_grow",
    transition_style: "staggered_fade",
    chart_style: "terminal_dark_high_contrast",
    shape_language: "sharp_edges_with_stroke",
    texture_usage: "none",
    ui_treatment: "broadcast_documentary",
    policy_3d: "avoid",
    caption_style: "minimal_bottom",
    emphasis_style: "color_highlight"
  }
};