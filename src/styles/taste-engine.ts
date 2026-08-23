// ============================================================
// TASTE ENGINE - Premium Design System Architecture
// ============================================================
// Layer 1: Base Taste (applies to ALL systems)
// Layer 2: Design System extensions  
// Layer 3: Scene archetypes
//
// Settings: DESIGN_VARIANCE=7, MOTION_INTENSITY=5, VISUAL_DENSITY=5

import type { ReactFC } from "@/styles/types";

// --------------------------------------------------------
// LAYER 1: TASTE BASE (Foundation - inherited by all)
// --------------------------------------------------------
export const tasteBase = {
  // Motion physics (taste-skill, soft-skill)
  // NO linear easing - premium spring physics only
  motion: {
    ease: "cubic-bezier(0.16, 1, 0.3, 1)",
    spring: {
      stiffness: 100,
      damping: 20,
      mass: 1,
    },
    duration: {
      instant: 100,
      fast: 150,
      normal: 300,
      slow: 700,
      cinematic: 1200,
    },
    stagger: 80,
  },
  
  // Typography (taste-skill, redesign-skill)
  typography: {
    // Display: tight tracking, no leading
    display: {
      size: "6xl",
      tracking: "-0.03em",
      leading: "1",
      weight: 700,
    },
    // Body: constrained width, relaxed line-height
    body: {
      maxWidth: "65ch",
      leading: 1.6,
      weight: 400,
    },
    // Mono for data
    mono: {
      font: "'JetBrains Mono', 'Geist Mono', monospace",
      fallback: "ui-monospace, monospace",
    },
  },
  
  // Layout rules (taste-skill, soft-skill)
  layout: {
    // Mobile viewport stability (NOT h-screen)
    minHeight: "100dvh",
    // Breakpoints
    breakpoints: {
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
    },
    // Border radii - crisp and varied
    borderRadius: {
      sm: 4,
      md: 8,
      lg: 12,
      xl: 24,
      full: 9999,
    },
    // Bento grid
    grid: {
      gap: 24,
      cols: 12,
    },
  },
  
  // Anti-patterns (taste-skill)
  banned: {
    fonts: ["Inter", "Roboto", "Arial"],
    icons: ["Lucide basic", "Feather basic"],
    patterns: ["centered hero", "3-column cards", "AI purple glow"],
    content: ["John Doe", "Lorem Ipsum", "Elevate", "Seamless"],
  },
} as const;

// --------------------------------------------------------
// LAYER 2: DESIGN SYSTEM EXTENSIONS
// Each system extends tasteBase with overrides
// --------------------------------------------------------
export type DesignSystemId = 
  | "taste" 
  | "figma_modern" 
  | "vox_professional" 
  | "gay_ishaan"
  | "minimalist"
  | "soft"
  | "broadcast"
  | "futuristic_ai"
  | "consulting"
  | "startup";

export interface DesignSystem {
  id: DesignSystemId;
  name: string;
  description: string;
  accent: string;
  palette: {
    background: string;
    surface: string;
    primary: string;
    secondary: string;
    accent: string;
    accentMuted: string;
    accents: string[];
  };
  typography: {
    heading: string;
    body: string;
    mono: string;
  };
  effects: {
    textGlow: boolean;
    glass: boolean;
    grain: boolean;
    glitch: boolean;
  };
  sceneBehavior: {
    showCaptions: boolean;
    showMetrics: boolean;
    stickyDuration: "full" | "partial" | "none";
    chartType: "sparkline" | "bar" | "area" | "none";
  };
}

export const designSystems: Record<DesignSystemId, DesignSystem> = {
  taste: {
    id: "taste",
    name: "Taste",
    description: "Premium high-agency design",
    accent: "#3B82F6",
    palette: {
      background: "#0C0C0F",
      surface: "#141418",
      primary: "#FAFAFA",
      secondary: "#A1A1AA",
      accent: "#3B82F6",
      accentMuted: "#1E40AF",
      accents: ["#3B82F6", "#10B981", "#F59E0B", "#EF4444"],
    },
    typography: {
      heading: "'Geist Sans', 'Outfit', sans-serif",
      body: "'Geist Sans', 'Outfit', sans-serif",
      mono: "'Geist Mono', 'JetBrains Mono', monospace",
    },
    effects: {
      textGlow: true,
      glass: true,
      grain: false,
      glitch: false,
    },
    sceneBehavior: {
      showCaptions: true,
      showMetrics: true,
      stickyDuration: "full",
      chartType: "sparkline",
    },
  },
  
  figma_modern: {
    id: "figma_modern",
    name: "Figma Modern",
    description: "Clean YouTube-worthy editorial (YouTube default)",
    accent: "#18A0FB",
    palette: {
      background: "#F8F9FA",
      surface: "#FFFFFF",
      primary: "#111827",
      secondary: "#6B7280",
      accent: "#18A0FB",
      accentMuted: "#DBEAFE",
      accents: ["#18A0FB", "#A259FF", "#F24E1E", "#1BC47D"], // Figma brand colors
    },
    typography: {
      heading: "'Inter Tight', 'Inter', sans-serif",
      body: "'Inter', sans-serif",
      mono: "'JetBrains Mono', monospace",
    },
    effects: {
      textGlow: false,
      glass: false,
      grain: false,
      glitch: false,
    },
    sceneBehavior: {
      showCaptions: true,
      showMetrics: true,
      stickyDuration: "full",
      chartType: "bar",
    },
  },
  
  vox_professional: {
    id: "vox_professional",
    name: "Vox Professional",
    description: "High-contrast editorial journalism",
    accent: "#FF3B30",
    palette: {
      background: "#0A0A0A",
      surface: "#141414",
      primary: "#FFFFFF",
      secondary: "#8E8E93",
      accent: "#FF3B30",
      accentMuted: "#7Q2500",
      accents: ["#FF3B30", "#FFCC00", "#34C759", "#0A84FF"],
    },
    typography: {
      heading: "'Editorial New', 'Georgia', serif",
      body: "'Inter', sans-serif",
      mono: "'JetBrains Mono', monospace",
    },
    effects: {
      textGlow: true,
      glass: false,
      grain: false,
      glitch: false,
    },
    sceneBehavior: {
      showCaptions: true,
      showMetrics: true,
      stickyDuration: "full",
      chartType: "sparkline",
    },
  },
  
  gay_ishaan: {
    id: "gay_ishaan",
    name: "Gay Ishaan",
    description: "Tech-noir neon aesthetic",
    accent: "#E0AAFF",
    palette: {
      background: "#10002B",
      surface: "#1A0533",
      primary: "#E0AAFF",
      secondary: "#C77DFF",
      accent: "#E0AAFF",
      accentMuted: "#7B2CBF",
      accents: ["#7B2CBF", "#9D4EDD", "#00F5D4", "#FF00A6"],
    },
    typography: {
      heading: "'Poppins', sans-serif",
      body: "'Roboto Mono', monospace",
      mono: "'Roboto Mono', monospace",
    },
    effects: {
      textGlow: true,
      glass: true,
      grain: false,
      glitch: true,
    },
    sceneBehavior: {
      showCaptions: true,
      showMetrics: true,
      stickyDuration: "full",
      chartType: "area",
    },
  },
  
  minimalist: {
    id: "minimalist",
    name: "Minimalist",
    description: "Editorial clean (Notion/Linear inspired)",
    accent: "#10B981",
    palette: {
      background: "#F7F6F3",
      surface: "#FFFFFF",
      primary: "#1F2937",
      secondary: "#787774",
      accent: "#10B981",
      accentMuted: "#D1FAE5",
      accents: ["#10B981", "#3B82F6", "#F59E0B", "#EF4444"],
    },
    typography: {
      heading: "'Newsreader', 'Playfair Display', serif",
      body: "'Switzer', 'Inter', sans-serif",
      mono: "'JetBrains Mono', monospace",
    },
    effects: {
      textGlow: false,
      glass: false,
      grain: true,
      glitch: false,
    },
    sceneBehavior: {
      showCaptions: true,
      showMetrics: false,
      stickyDuration: "partial",
      chartType: "none",
    },
  },
  
  soft: {
    id: "soft",
    name: "Soft UI",
    description: "Expensive premium feel with depth",
    accent: "#8B5CF6",
    palette: {
      background: "#0F0F12",
      surface: "#1A1A20",
      primary: "#F4F4F5",
      secondary: "#71717A",
      accent: "#8B5CF6",
      accentMuted: "#4C1D95",
      accents: ["#8B5CF6", "#EC4899", "#06B6D4", "#F59E0B"],
    },
    typography: {
      heading: "'Cabinet Grotesk', sans-serif",
      body: "'Inter', sans-serif",
      mono: "'Geist Mono', monospace",
    },
    effects: {
      textGlow: false,
      glass: true,
      grain: false,
      glitch: false,
    },
    sceneBehavior: {
      showCaptions: true,
      showMetrics: true,
      stickyDuration: "full",
      chartType: "sparkline",
    },
  },
  
  broadcast: {
    id: "broadcast",
    name: "Broadcast",
    description: "Dark cinematic terminal",
    accent: "#F59E0B",
    palette: {
      background: "#08080A",
      surface: "#0C0C0F",
      primary: "#E4E4E7",
      secondary: "#71717A",
      accent: "#F59E0B",
      accentMuted: "#78350F",
      accents: ["#F59E0B", "#EF4444", "#10B981", "#3B82F6"],
    },
    typography: {
      heading: "'JetBrains Mono', monospace",
      body: "'Inter', sans-serif",
      mono: "'JetBrains Mono', monospace",
    },
    effects: {
      textGlow: true,
      glass: false,
      grain: true,
      glitch: false,
    },
    sceneBehavior: {
      showCaptions: true,
      showMetrics: true,
      stickyDuration: "full",
      chartType: "sparkline",
    },
  },
  
  futuristic_ai: {
    id: "futuristic_ai",
    name: "Futuristic AI",
    description: "Tron/cyberpunk aesthetics",
    accent: "#00F5D4",
    palette: {
      background: "#000000",
      surface: "#0A0A0A",
      primary: "#00F5D4",
      secondary: "#00D4AA",
      accent: "#00F5D4",
      accentMuted: "#004D40",
      accents: ["#00F5D4", "#FF00A6", "#00D4AA", "#7B2CBF"],
    },
    typography: {
      heading: "'Orbitron', sans-serif",
      body: "'Rajdhani', sans-serif",
      mono: "'Share Tech Mono', monospace",
    },
    effects: {
      textGlow: true,
      glass: true,
      grain: false,
      glitch: true,
    },
    sceneBehavior: {
      showCaptions: true,
      showMetrics: true,
      stickyDuration: "full",
      chartType: "area",
    },
  },
  
  consulting: {
    id: "consulting",
    name: "Consulting Clean",
    description: "McKinsey-style infographics",
    accent: "#1E3A8A",
    palette: {
      background: "#FFFFFF",
      surface: "#F8FAFC",
      primary: "#1E293B",
      secondary: "#64748B",
      accent: "#1E3A8A",
      accentMuted: "#DBEAFE",
      accents: ["#1E3A8A", "#DC2626", "#16A34A", "#CA8A04"],
    },
    typography: {
      heading: "'Playfair Display', serif",
      body: "'Source Sans Pro', sans-serif",
      mono: "'JetBrains Mono', monospace",
    },
    effects: {
      textGlow: false,
      glass: false,
      grain: false,
      glitch: false,
    },
    sceneBehavior: {
      showCaptions: true,
      showMetrics: true,
      stickyDuration: "full",
      chartType: "bar",
    },
  },
  
  startup: {
    id: "startup",
    name: "Startup Launch",
    description: "Vercel/Linear tier SaaS",
    accent: "#6366F1",
    palette: {
      background: "#0A0A0E",
      surface: "#13131A",
      primary: "#FAFAFA",
      secondary: "#A1A1AA",
      accent: "#6366F1",
      accentMuted: "#312E81",
      accents: ["#6366F1", "#EC4899", "#10B981", "#F59E0B"],
    },
    typography: {
      heading: "'Geist Sans', sans-serif",
      body: "'Geist Sans', sans-serif",
      mono: "'Geist Mono', monospace",
    },
    effects: {
      textGlow: false,
      glass: true,
      grain: false,
      glitch: false,
    },
    sceneBehavior: {
      showCaptions: true,
      showMetrics: true,
      stickyDuration: "full",
      chartType: "sparkline",
    },
  },
};

// --------------------------------------------------------
// LAYER 3: SCENE ARCHETYPES
// Components the AI can choose from for each scene
// --------------------------------------------------------

export type SceneArchetype = 
  | "chart_sparkline"
  | "chart_bar"
  | "chart_area"
  | "editorial_news"
  | "bento_grid"
  | "kinetic_typography"
  | "counter_number"
  | "timeline_sequence"
  | "quote_pull"
  | "data_card";

export const sceneArchetypes = {
  chart_sparkline: {
    name: "Sparkline Chart",
    description: "Animated SVG line chart for crypto/stock data",
    dataSource: "coinbase",
    stickyDuration: "full",
    animations: ["draw", "pulse"],
  },
  chart_bar: {
    name: "Bar Chart",
    description: "Comparison bars for metrics/rankings",
    dataSource: "extracted",
    stickyDuration: "full",
    animations: ["grow", "stagger"],
  },
  chart_area: {
    name: "Area Chart",
    description: "Filled area chart with gradient",
    dataSource: "coinbase",
    stickyDuration: "full",
    animations: ["fill", "wave"],
  },
  editorial_news: {
    name: "News Headlines",
    description: "Editorial-style news cards from Google News",
    dataSource: "google_news",
    stickyDuration: "partial",
    animations: ["slide", "fade"],
  },
  bento_grid: {
    name: "Bento Grid",
    description: "Vercel-style asymmetric data tiles",
    dataSource: "extracted",
    stickyDuration: "full",
    animations: ["stagger", "scale"],
  },
  kinetic_typography: {
    name: "Kinetic Text",
    description: "Text emphasis effects (scramble, reveal, scale)",
    dataSource: "transcript",
    stickyDuration: "full",
    animations: ["scramble", "reveal"],
  },
  counter_number: {
    name: "Number Counter",
    description: "Animated counting numbers",
    dataSource: "extracted",
    stickyDuration: "full",
    animations: ["count", "pulse"],
  },
  timeline_sequence: {
    name: "Timeline",
    description: "Horizontal timeline of events",
    dataSource: "transcript",
    stickyDuration: "full",
    animations: ["progress", "reveal"],
  },
  quote_pull: {
    name: "Quote Card",
    description: "Featured quote with source attribution",
    dataSource: "transcript",
    stickyDuration: "full",
    animations: ["reveal", "glow"],
  },
  data_card: {
    name: "Data Card",
    description: "Single stat with label and trend indicator",
    dataSource: "extracted",
    stickyDuration: "full",
    animations: ["count", "glow"],
  },
} as const;

// Helper to get tokens
export function getDesignTokens(style: DesignSystemId) {
  return designSystems[style] || designSystems.taste;
}

// Helper to check if data source is needed
export function requiresDataSource(archetype: SceneArchetype): boolean {
  return sceneArchetypes[archetype].dataSource !== "transcript";
}