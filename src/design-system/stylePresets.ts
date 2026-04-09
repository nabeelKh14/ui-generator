import { z } from "zod";

// ============================================
// PREMIUM VISUAL STYLE PRESETS
// 8 High-end cinematic infographic styles
// ============================================

export const StylePresetSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  palette: z.object({
    primary: z.string(),
    secondary: z.string(),
    accent: z.string(),
    background: z.string(),
    surface: z.string(),
    text: z.string(),
    textMuted: z.string(),
    success: z.string().optional(),
    warning: z.string().optional(),
    error: z.string().optional(),
    neutral: z.array(z.string())
  }),
  typography: z.object({
    headingFont: z.string(),
    bodyFont: z.string(),
    monoFont: z.string().optional(),
    baseSize: z.number(),
    scaleRatio: z.number(),
    lineHeight: z.number(),
    letterSpacing: z.number()
  }),
  motion: z.object({
    defaultSpring: z.object({
      mass: z.number(),
      stiffness: z.number(),
      damping: z.number()
    }),
    transitionDuration: z.object({
      fast: z.number(),
      medium: z.number(),
      slow: z.number()
    }),
    staggerOffset: z.number(),
    motionBlur: z.boolean(),
    easing: z.string()
  }),
  transitions: z.object({
    defaultIn: z.string(),
    defaultOut: z.string(),
    sceneTransition: z.string(),
    emphasisTransition: z.string()
  }),
  charts: z.object({
    lineWidth: z.number(),
    dotSize: z.number(),
    barRadius: z.number(),
    gridOpacity: z.number(),
    animatePoints: z.boolean()
  }),
  shapes: z.object({
    cornerRadius: z.number(),
    strokeWidth: z.number(),
    shadowIntensity: z.number()
  }),
  textures: z.object({
    noiseOpacity: z.number(),
    grainIntensity: z.number(),
    vignetteOpacity: z.number()
  }),
  threeDPolicy: z.enum(["conservative", "moderate", "generous"]),
  captionStyle: z.object({
    fontSize: z.number(),
    lineHeight: z.number(),
    position: z.enum(["bottom", "top", "center"]),
    backgroundOpacity: z.number()
  }),
  uiTreatment: z.object({
    glassMorphism: z.boolean(),
    borderOpacity: z.number(),
    shadowOpacity: z.number()
  }),
  emphasis: z.object({
    scaleMultiplier: z.number(),
    colorAccent: z.boolean(),
    particleEffect: z.boolean()
  })
});

export type StylePreset = z.infer<typeof StylePresetSchema>;

// ============================================
// PRESET DEFINITIONS
// ============================================

export const STYLE_PRESETS: Record<string, StylePreset> = {
  // 1. Bloomberg Financial Terminal Cinematic
  "bloomberg-terminal": {
    id: "bloomberg-terminal",
    name: "Bloomberg Terminal",
    description: "High-end financial cinematic with data density and precision",
    palette: {
      primary: "#00FFA3",
      secondary: "#FF6B6B",
      accent: "#FFD93D",
      background: "#0A0E17",
      surface: "#121A29",
      text: "#FFFFFF",
      textMuted: "#6B7280",
      success: "#00FFA3",
      warning: "#FFD93D",
      error: "#FF6B6B",
      neutral: ["#1F2937", "#374151", "#4B5563", "#6B7280", "#9CA3AF"]
    },
    typography: {
      headingFont: "Inter Black",
      bodyFont: "Inter",
      monoFont: "JetBrains Mono",
      baseSize: 16,
      scaleRatio: 1.333,
      lineHeight: 1.2,
      letterSpacing: -0.02
    },
    motion: {
      defaultSpring: { mass: 1, stiffness: 200, damping: 22 },
      transitionDuration: { fast: 150, medium: 300, slow: 500 },
      staggerOffset: 40,
      motionBlur: true,
      easing: "easeOutCubic"
    },
    transitions: {
      defaultIn: "fade",
      defaultOut: "fade",
      sceneTransition: "wipe",
      emphasisTransition: "scale"
    },
    charts: {
      lineWidth: 3,
      dotSize: 6,
      barRadius: 2,
      gridOpacity: 0.1,
      animatePoints: true
    },
    shapes: {
      cornerRadius: 2,
      strokeWidth: 1,
      shadowIntensity: 0.2
    },
    textures: {
      noiseOpacity: 0.03,
      grainIntensity: 0.05,
      vignetteOpacity: 0.15
    },
    threeDPolicy: "moderate",
    captionStyle: {
      fontSize: 18,
      lineHeight: 1.4,
      position: "bottom",
      backgroundOpacity: 0.8
    },
    uiTreatment: {
      glassMorphism: false,
      borderOpacity: 0.3,
      shadowOpacity: 0.1
    },
    emphasis: {
      scaleMultiplier: 1.1,
      colorAccent: true,
      particleEffect: false
    }
  },

  // 2. Apple Keynote Minimal Luxury
  "apple-keynote": {
    id: "apple-keynote",
    name: "Apple Keynote",
    description: "Ultra minimal, elegant, generous whitespace, cinematic motion",
    palette: {
      primary: "#000000",
      secondary: "#1D1D1F",
      accent: "#0071E3",
      background: "#FFFFFF",
      surface: "#F5F5F7",
      text: "#1D1D1F",
      textMuted: "#86868B",
      success: "#34C759",
      warning: "#FF9500",
      error: "#FF3B30",
      neutral: ["#F5F5F7", "#E5E5EA", "#D1D1D6", "#86868B", "#636366"]
    },
    typography: {
      headingFont: "SF Pro Display Bold",
      bodyFont: "SF Pro Display",
      baseSize: 18,
      scaleRatio: 1.414,
      lineHeight: 1.1,
      letterSpacing: -0.01
    },
    motion: {
      defaultSpring: { mass: 1, stiffness: 120, damping: 20 },
      transitionDuration: { fast: 200, medium: 400, slow: 700 },
      staggerOffset: 80,
      motionBlur: true,
      easing: "easeOutQuart"
    },
    transitions: {
      defaultIn: "fade",
      defaultOut: "fade",
      sceneTransition: "cross_dissolve",
      emphasisTransition: "scale"
    },
    charts: {
      lineWidth: 2.5,
      dotSize: 5,
      barRadius: 8,
      gridOpacity: 0.05,
      animatePoints: false
    },
    shapes: {
      cornerRadius: 16,
      strokeWidth: 0,
      shadowIntensity: 0.08
    },
    textures: {
      noiseOpacity: 0,
      grainIntensity: 0,
      vignetteOpacity: 0
    },
    threeDPolicy: "generous",
    captionStyle: {
      fontSize: 24,
      lineHeight: 1.3,
      position: "bottom",
      backgroundOpacity: 0
    },
    uiTreatment: {
      glassMorphism: true,
      borderOpacity: 0.1,
      shadowOpacity: 0.05
    },
    emphasis: {
      scaleMultiplier: 1.05,
      colorAccent: false,
      particleEffect: false
    }
  },

  // 3. Figma Modern Product Explainer
  "figma-modern": {
    id: "figma-modern",
    name: "Figma Modern",
    description: "Clean, geometric, friendly product explainer aesthetic",
    palette: {
      primary: "#000000",
      secondary: "#7C3AED",
      accent: "#F75477",
      background: "#FFFFFF",
      surface: "#F8F9FA",
      text: "#1A1A1A",
      textMuted: "#6B7280",
      success: "#10B981",
      warning: "#F59E0B",
      error: "#EF4444",
      neutral: ["#F3F4F6", "#E5E7EB", "#D1D5DB", "#9CA3AF", "#6B7280"]
    },
    typography: {
      headingFont: "Inter Bold",
      bodyFont: "Inter",
      baseSize: 16,
      scaleRatio: 1.25,
      lineHeight: 1.3,
      letterSpacing: -0.01
    },
    motion: {
      defaultSpring: { mass: 1, stiffness: 180, damping: 18 },
      transitionDuration: { fast: 150, medium: 300, slow: 500 },
      staggerOffset: 60,
      motionBlur: false,
      easing: "easeOutCirc"
    },
    transitions: {
      defaultIn: "slide_up",
      defaultOut: "fade",
      sceneTransition: "slide",
      emphasisTransition: "scale"
    },
    charts: {
      lineWidth: 2,
      dotSize: 4,
      barRadius: 6,
      gridOpacity: 0.08,
      animatePoints: true
    },
    shapes: {
      cornerRadius: 8,
      strokeWidth: 1,
      shadowIntensity: 0.1
    },
    textures: {
      noiseOpacity: 0,
      grainIntensity: 0,
      vignetteOpacity: 0
    },
    threeDPolicy: "conservative",
    captionStyle: {
      fontSize: 20,
      lineHeight: 1.4,
      position: "bottom",
      backgroundOpacity: 0.7
    },
    uiTreatment: {
      glassMorphism: false,
      borderOpacity: 0.15,
      shadowOpacity: 0.08
    },
    emphasis: {
      scaleMultiplier: 1.08,
      colorAccent: true,
      particleEffect: false
    }
  },

  // 4. Vox Editorial Explainer
  "vox-editorial": {
    id: "vox-editorial",
    name: "Vox Editorial",
    description: "Journalistic, authoritative, clean infographic style",
    palette: {
      primary: "#E71D36",
      secondary: "#264653",
      accent: "#2A9D8F",
      background: "#FFFFFF",
      surface: "#F8F9FA",
      text: "#1C1C1C",
      textMuted: "#6C757D",
      success: "#2A9D8F",
      warning: "#E9C46A",
      error: "#E71D36",
      neutral: ["#F8F9FA", "#E9ECEF", "#DEE2E6", "#ADB5BD", "#6C757D"]
    },
    typography: {
      headingFont: "Georgia Bold",
      bodyFont: "Georgia",
      baseSize: 18,
      scaleRatio: 1.333,
      lineHeight: 1.4,
      letterSpacing: 0
    },
    motion: {
      defaultSpring: { mass: 1, stiffness: 150, damping: 22 },
      transitionDuration: { fast: 250, medium: 450, slow: 750 },
      staggerOffset: 100,
      motionBlur: false,
      easing: "easeOutQuad"
    },
    transitions: {
      defaultIn: "fade",
      defaultOut: "fade",
      sceneTransition: "cross_dissolve",
      emphasisTransition: "fade"
    },
    charts: {
      lineWidth: 2,
      dotSize: 4,
      barRadius: 0,
      gridOpacity: 0.1,
      animatePoints: false
    },
    shapes: {
      cornerRadius: 0,
      strokeWidth: 2,
      shadowIntensity: 0.05
    },
    textures: {
      noiseOpacity: 0.02,
      grainIntensity: 0.03,
      vignetteOpacity: 0.05
    },
    threeDPolicy: "conservative",
    captionStyle: {
      fontSize: 22,
      lineHeight: 1.5,
      position: "bottom",
      backgroundOpacity: 0
    },
    uiTreatment: {
      glassMorphism: false,
      borderOpacity: 1,
      shadowOpacity: 0
    },
    emphasis: {
      scaleMultiplier: 1,
      colorAccent: true,
      particleEffect: false
    }
  },

  // 5. Futuristic AI Systems Diagram
  "futuristic-ai": {
    id: "futuristic-ai",
    name: "Futuristic AI",
    description: "Tech-forward, glowing, network-focused aesthetic",
    palette: {
      primary: "#00D4FF",
      secondary: "#7928CA",
      accent: "#FF0080",
      background: "#000000",
      surface: "#0A0A0A",
      text: "#FFFFFF",
      textMuted: "#4D4D4D",
      success: "#00FF94",
      warning: "#FFD166",
      error: "#FF4757",
      neutral: ["#1A1A1A", "#333333", "#4D4D4D", "#666666", "#808080"]
    },
    typography: {
      headingFont: "Rajdhani Bold",
      bodyFont: "Rajdhani",
      monoFont: "JetBrains Mono",
      baseSize: 16,
      scaleRatio: 1.414,
      lineHeight: 1.2,
      letterSpacing: 0.02
    },
    motion: {
      defaultSpring: { mass: 0.8, stiffness: 250, damping: 18 },
      transitionDuration: { fast: 120, medium: 250, slow: 400 },
      staggerOffset: 30,
      motionBlur: true,
      easing: "easeOutExpo"
    },
    transitions: {
      defaultIn: "scale",
      defaultOut: "fade",
      sceneTransition: "glitch",
      emphasisTransition: "iris"
    },
    charts: {
      lineWidth: 2,
      dotSize: 6,
      barRadius: 2,
      gridOpacity: 0.15,
      animatePoints: true
    },
    shapes: {
      cornerRadius: 4,
      strokeWidth: 1,
      shadowIntensity: 0.3
    },
    textures: {
      noiseOpacity: 0.05,
      grainIntensity: 0.08,
      vignetteOpacity: 0.2
    },
    threeDPolicy: "generous",
    captionStyle: {
      fontSize: 18,
      lineHeight: 1.3,
      position: "bottom",
      backgroundOpacity: 0.5
    },
    uiTreatment: {
      glassMorphism: true,
      borderOpacity: 0.5,
      shadowOpacity: 0.2
    },
    emphasis: {
      scaleMultiplier: 1.15,
      colorAccent: true,
      particleEffect: true
    }
  },

  // 6. Ultra Clean Consulting Infographic
  "consulting-clean": {
    id: "consulting-clean",
    name: "McKinsey Consulting",
    description: "Professional, precise, authoritative business style",
    palette: {
      primary: "#003057",
      secondary: "#005EB8",
      accent: "#FF7F32",
      background: "#FFFFFF",
      surface: "#F7F7F7",
      text: "#1C1C1C",
      textMuted: "#5D5D5D",
      success: "#008738",
      warning: "#FDB927",
      error: "#C8102E",
      neutral: ["#F7F7F7", "#E0E0E0", "#B0B0B0", "#7D7D7D", "#5D5D5D"]
    },
    typography: {
      headingFont: "Helvetica Now Bold",
      bodyFont: "Helvetica Now",
      baseSize: 16,
      scaleRatio: 1.25,
      lineHeight: 1.3,
      letterSpacing: 0
    },
    motion: {
      defaultSpring: { mass: 1, stiffness: 160, damping: 24 },
      transitionDuration: { fast: 200, medium: 400, slow: 600 },
      staggerOffset: 80,
      motionBlur: false,
      easing: "easeInOutCubic"
    },
    transitions: {
      defaultIn: "fade",
      defaultOut: "fade",
      sceneTransition: "cross_dissolve",
      emphasisTransition: "fade"
    },
    charts: {
      lineWidth: 2,
      dotSize: 3,
      barRadius: 0,
      gridOpacity: 0.05,
      animatePoints: false
    },
    shapes: {
      cornerRadius: 0,
      strokeWidth: 1,
      shadowIntensity: 0.05
    },
    textures: {
      noiseOpacity: 0,
      grainIntensity: 0,
      vignetteOpacity: 0
    },
    threeDPolicy: "conservative",
    captionStyle: {
      fontSize: 20,
      lineHeight: 1.4,
      position: "bottom",
      backgroundOpacity: 0
    },
    uiTreatment: {
      glassMorphism: false,
      borderOpacity: 0.8,
      shadowOpacity: 0.03
    },
    emphasis: {
      scaleMultiplier: 1.03,
      colorAccent: true,
      particleEffect: false
    }
  },

  // 7. Bold Startup Launch Trailer
  "startup-launch": {
    id: "startup-launch",
    name: "Startup Launch",
    description: "Energetic, bold, high-impact startup aesthetic",
    palette: {
      primary: "#6366F1",
      secondary: "#EC4899",
      accent: "#F59E0B",
      background: "#0F0F23",
      surface: "#1A1A2E",
      text: "#FFFFFF",
      textMuted: "#94A3B8",
      success: "#10B981",
      warning: "#F59E0B",
      error: "#EF4444",
      neutral: ["#1E293B", "#334155", "#475569", "#64748B", "#94A3B8"]
    },
    typography: {
      headingFont: "Space Grotesk Bold",
      bodyFont: "Space Grotesk",
      baseSize: 18,
      scaleRatio: 1.5,
      lineHeight: 1.1,
      letterSpacing: -0.02
    },
    motion: {
      defaultSpring: { mass: 0.8, stiffness: 300, damping: 15 },
      transitionDuration: { fast: 100, medium: 200, slow: 350 },
      staggerOffset: 40,
      motionBlur: true,
      easing: "easeOutBack"
    },
    transitions: {
      defaultIn: "scale",
      defaultOut: "slide_down",
      sceneTransition: "cover",
      emphasisTransition: "iris"
    },
    charts: {
      lineWidth: 3,
      dotSize: 6,
      barRadius: 4,
      gridOpacity: 0.1,
      animatePoints: true
    },
    shapes: {
      cornerRadius: 12,
      strokeWidth: 2,
      shadowIntensity: 0.2
    },
    textures: {
      noiseOpacity: 0.04,
      grainIntensity: 0.06,
      vignetteOpacity: 0.15
    },
    threeDPolicy: "generous",
    captionStyle: {
      fontSize: 24,
      lineHeight: 1.2,
      position: "center",
      backgroundOpacity: 0.6
    },
    uiTreatment: {
      glassMorphism: true,
      borderOpacity: 0.3,
      shadowOpacity: 0.15
    },
    emphasis: {
      scaleMultiplier: 1.2,
      colorAccent: true,
      particleEffect: true
    }
  },

  // 8. Dark Premium Data Documentary
  "data-documentary": {
    id: "data-documentary",
    name: "Data Documentary",
    description: "Cinematic, moody, premium data storytelling",
    palette: {
      primary: "#F8FAFC",
      secondary: "#CBD5E1",
      accent: "#3B82F6",
      background: "#020617",
      surface: "#0F172A",
      text: "#F1F5F9",
      textMuted: "#64748B",
      success: "#22C55E",
      warning: "#EAB308",
      error: "#EF4444",
      neutral: ["#1E293B", "#334155", "#475569", "#64748B", "#94A3B8"]
    },
    typography: {
      headingFont: "Inter Black",
      bodyFont: "Inter",
      baseSize: 16,
      scaleRatio: 1.333,
      lineHeight: 1.4,
      letterSpacing: 0
    },
    motion: {
      defaultSpring: { mass: 1.2, stiffness: 80, damping: 16 },
      transitionDuration: { fast: 400, medium: 700, slow: 1200 },
      staggerOffset: 150,
      motionBlur: true,
      easing: "easeOutQuart"
    },
    transitions: {
      defaultIn: "fade",
      defaultOut: "fade",
      sceneTransition: "morph",
      emphasisTransition: "scale"
    },
    charts: {
      lineWidth: 2,
      dotSize: 4,
      barRadius: 4,
      gridOpacity: 0.05,
      animatePoints: false
    },
    shapes: {
      cornerRadius: 6,
      strokeWidth: 1,
      shadowIntensity: 0.15
    },
    textures: {
      noiseOpacity: 0.08,
      grainIntensity: 0.1,
      vignetteOpacity: 0.3
    },
    threeDPolicy: "moderate",
    captionStyle: {
      fontSize: 22,
      lineHeight: 1.5,
      position: "bottom",
      backgroundOpacity: 0
    },
    uiTreatment: {
      glassMorphism: false,
      borderOpacity: 0.2,
      shadowOpacity: 0.1
    },
    emphasis: {
      scaleMultiplier: 1.05,
      colorAccent: true,
      particleEffect: false
    }
  }
};

// Default preset
export const DEFAULT_STYLE_PRESET = STYLE_PRESETS["data-documentary"];

// Get preset by ID with fallback
export function getStylePreset(id: string): StylePreset {
  return STYLE_PRESETS[id] || DEFAULT_STYLE_PRESET;
}
