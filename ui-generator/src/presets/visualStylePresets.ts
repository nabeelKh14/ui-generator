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
  caption_style: "minimal_bottom" | "bold_center" | "typewriter_box";
  emphasis_style: "color_highlight" | "scale_pop" | "glow_effect";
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
    palette: { background: "#ffffff", primary: "#000000", secondary: "#e5e5e5", accents: ["#1abc9c", "#f2c464", "#e74c3c"] },
    typography: { heading: "Whyte", body: "Inter", style: "ui_focused" },
    motion_style: "spring_bouncy",
    transition_style: "zoom_blur",
    chart_style: "flat_bold",
    shape_language: "heavy_rounded",
    texture_usage: "none",
    ui_treatment: "abstract_wireframe",
    policy_3d: "avoid",
    caption_style: "minimal_bottom",
    emphasis_style: "scale_pop"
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
  startup_launch: {
    palette: { background: "#111111", primary: "#ffffff", secondary: "#a1a1aa", accents: ["#f43f5e", "#8b5cf6"] },
    typography: { heading: "Clash Display", body: "Satoshi", style: "bold_display" },
    motion_style: "spring_bouncy",
    transition_style: "harsh_cut",
    chart_style: "glassmorphism_3d",
    shape_language: "heavy_rounded",
    texture_usage: "subtle_noise",
    ui_treatment: "abstract_wireframe",
    policy_3d: "hero_moments",
    caption_style: "bold_center",
    emphasis_style: "scale_pop"
  }
};