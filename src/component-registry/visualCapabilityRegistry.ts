import { ComponentCategory, InformationType } from "../schemas/CinematicInfographicSpec";

// ============================================
// VISUAL COMPONENT CAPABILITY REGISTRY
// Central source of truth for all available components
// Maps information types to optimal visual treatments
// ============================================

export interface ComponentRegistryEntry {
  componentId: string;
  componentName: string;
  category: ComponentCategory;
  importPath: string;
  requiredProps: string[];
  optionalProps: string[];
  supportedUseCases: InformationType[];
  antiUseCases: InformationType[];
  visualIntensity: 1 | 2 | 3 | 4 | 5;
  dataCompatibility: "none" | "numeric" | "categorical" | "timeseries" | "multivariate";
  typographyCompatibility: "none" | "minimal" | "headline" | "body" | "mixed";
  durationSweetSpot: { min: number; max: number }; // Seconds
  transitionCompatibility: string[];
  performanceCost: 1 | 2 | 3 | 4 | 5;
  fallbackStrategy: string;
  examplePrompts: string[];
}

export const VISUAL_COMPONENT_REGISTRY: Record<string, ComponentRegistryEntry> = {
  // ============================================
  // TYPOGRAPHY COMPONENTS
  // ============================================
  
  "kinetic-headline": {
    componentId: "kinetic-headline",
    componentName: "Kinetic Headline",
    category: "typography",
    importPath: "@/components/typography/KineticHeadline",
    requiredProps: ["text"],
    optionalProps: ["subtext", "animation", "delay"],
    supportedUseCases: ["emotional_emphasis", "abstract_concept"],
    antiUseCases: ["statistic", "comparison", "process"],
    visualIntensity: 3,
    dataCompatibility: "none",
    typographyCompatibility: "headline",
    durationSweetSpot: { min: 2, max: 6 },
    transitionCompatibility: ["fade", "scale", "morph"],
    performanceCost: 2,
    fallbackStrategy: "Static headline with fade animation",
    examplePrompts: ["Big bold statement", "Key takeaway", "Section header", "Reveal core idea"]
  },

  "typewriter-segment": {
    componentId: "typewriter-segment",
    componentName: "Typewriter Segment",
    category: "typography",
    importPath: "@/components/typography/Typewriter",
    requiredProps: ["text"],
    optionalProps: ["speed", "cursor", "highlight"],
    supportedUseCases: ["conversation", "process", "sequence", "emotional_emphasis"],
    antiUseCases: ["statistic", "comparison", "ranking"],
    visualIntensity: 2,
    dataCompatibility: "none",
    typographyCompatibility: "body",
    durationSweetSpot: { min: 1, max: 8 },
    transitionCompatibility: ["fade", "reveal"],
    performanceCost: 1,
    fallbackStrategy: "Static text with progressive opacity",
    examplePrompts: ["Quote reveal", "Thought process", "Chat transcription", "Gradual explanation"]
  },

  "rotating-word-carousel": {
    componentId: "rotating-word-carousel",
    componentName: "Rotating Word Carousel",
    category: "typography",
    importPath: "@/components/typography/WordCarousel",
    requiredProps: ["words"],
    optionalProps: ["prefix", "suffix", "speed"],
    supportedUseCases: ["comparison", "sequence", "transformation", "ranking"],
    antiUseCases: ["statistic", "process", "cause_effect"],
    visualIntensity: 3,
    dataCompatibility: "categorical",
    typographyCompatibility: "headline",
    durationSweetSpot: { min: 3, max: 10 },
    transitionCompatibility: ["slide", "cover"],
    performanceCost: 2,
    fallbackStrategy: "Static list with staggered reveal",
    examplePrompts: ["Multiple benefits", "Feature list", "Comparison points", "Alternative options"]
  },

  // ============================================
  // STAT WIDGETS
  // ============================================

  "metric-card": {
    componentId: "metric-card",
    componentName: "Metric Card",
    category: "stat_widgets",
    importPath: "@/components/widgets/MetricCard",
    requiredProps: ["value", "label"],
    optionalProps: ["prefix", "suffix", "trend", "icon"],
    supportedUseCases: ["statistic", "proof_citation", "comparison"],
    antiUseCases: ["process", "conversation", "abstract_concept"],
    visualIntensity: 2,
    dataCompatibility: "numeric",
    typographyCompatibility: "mixed",
    durationSweetSpot: { min: 2, max: 6 },
    transitionCompatibility: ["fade", "scale", "slide"],
    performanceCost: 1,
    fallbackStrategy: "Big number with label",
    examplePrompts: ["Key metric", "Success statistic", "Growth number", "Important figure"]
  },

  "stat-burst": {
    componentId: "stat-burst",
    componentName: "Stat Burst",
    category: "stat_widgets",
    importPath: "@/components/widgets/StatBurst",
    requiredProps: ["value", "label"],
    optionalProps: ["emphasis", "particles", "color"],
    supportedUseCases: ["statistic", "emotional_emphasis"],
    antiUseCases: ["process", "sequence", "comparison"],
    visualIntensity: 5,
    dataCompatibility: "numeric",
    typographyCompatibility: "headline",
    durationSweetSpot: { min: 1.5, max: 4 },
    transitionCompatibility: ["scale", "iris", "glitch"],
    performanceCost: 4,
    fallbackStrategy: "Count-up animation on metric card",
    examplePrompts: ["Wow moment", "Surprising statistic", "Climax reveal", "Impressive number"]
  },

  // ============================================
  // CHARTS
  // ============================================

  "line-chart": {
    componentId: "line-chart",
    componentName: "Line Chart",
    category: "charts",
    importPath: "@/components/charts/LineChart",
    requiredProps: ["data"],
    optionalProps: ["highlightPoints", "annotations", "animatePoints"],
    supportedUseCases: ["timeline", "comparison", "uncertainty"],
    antiUseCases: ["statistic", "conversation", "abstract_concept"],
    visualIntensity: 2,
    dataCompatibility: "timeseries",
    typographyCompatibility: "minimal",
    durationSweetSpot: { min: 4, max: 12 },
    transitionCompatibility: ["wipe", "reveal", "morph"],
    performanceCost: 3,
    fallbackStrategy: "Animated line draw with progressive reveal",
    examplePrompts: ["Trend over time", "Growth curve", "Market movement", "Performance history"]
  },

  "area-chart": {
    componentId: "area-chart",
    componentName: "Area Chart",
    category: "charts",
    importPath: "@/components/charts/AreaChart",
    requiredProps: ["data"],
    optionalProps: ["gradient", "fillOpacity", "lineVisible"],
    supportedUseCases: ["timeline", "comparison", "uncertainty"],
    antiUseCases: ["statistic", "conversation", "ranking"],
    visualIntensity: 3,
    dataCompatibility: "timeseries",
    typographyCompatibility: "minimal",
    durationSweetSpot: { min: 4, max: 10 },
    transitionCompatibility: ["wipe", "reveal"],
    performanceCost: 3,
    fallbackStrategy: "Line chart",
    examplePrompts: ["Volume over time", "Market size", "Cumulative growth", "Stacked values"]
  },

  "bar-chart": {
    componentId: "bar-chart",
    componentName: "Bar Chart",
    category: "charts",
    importPath: "@/components/charts/BarChart",
    requiredProps: ["data"],
    optionalProps: ["horizontal", "highlightBars", "ranked"],
    supportedUseCases: ["comparison", "ranking", "statistic"],
    antiUseCases: ["timeline", "conversation", "process"],
    visualIntensity: 2,
    dataCompatibility: "categorical",
    typographyCompatibility: "mixed",
    durationSweetSpot: { min: 3, max: 10 },
    transitionCompatibility: ["slide", "reveal", "scale"],
    performanceCost: 2,
    fallbackStrategy: "Staggered bar animation",
    examplePrompts: ["Category comparison", "Ranking", "Market share", "Performance breakdown"]
  },

  "dot-plot": {
    componentId: "dot-plot",
    componentName: "Dot Plot",
    category: "charts",
    importPath: "@/components/charts/DotPlot",
    requiredProps: ["data"],
    optionalProps: ["connectLines", "highlightDots"],
    supportedUseCases: ["comparison", "ranking", "uncertainty"],
    antiUseCases: ["timeline", "process", "conversation"],
    visualIntensity: 2,
    dataCompatibility: "categorical",
    typographyCompatibility: "mixed",
    durationSweetSpot: { min: 3, max: 8 },
    transitionCompatibility: ["fade", "scale"],
    performanceCost: 2,
    fallbackStrategy: "Static points with staggered reveal",
    examplePrompts: ["Distribution", "Scatter comparison", "Before/after", "Variance display"]
  },

  // ============================================
  // UI / CHAT COMPONENTS
  // ============================================

  "chat-interface": {
    componentId: "chat-interface",
    componentName: "Chat Interface",
    category: "ui_chat",
    importPath: "@/components/ui/ChatInterface",
    requiredProps: ["messages"],
    optionalProps: ["platform", "typingIndicator", "avatars"],
    supportedUseCases: ["conversation", "proof_citation", "product_flow"],
    antiUseCases: ["statistic", "comparison", "timeline"],
    visualIntensity: 2,
    dataCompatibility: "none",
    typographyCompatibility: "body",
    durationSweetSpot: { min: 4, max: 15 },
    transitionCompatibility: ["fade", "slide_up"],
    performanceCost: 2,
    fallbackStrategy: "Message bubbles with stagger animation",
    examplePrompts: ["Conversation", "Testimonial", "Support chat", "Product demo"]
  },

  "dm-sequence": {
    componentId: "dm-sequence",
    componentName: "DM Sequence",
    category: "ui_chat",
    importPath: "@/components/ui/DMSequence",
    requiredProps: ["messages"],
    optionalProps: ["profile", "timestamp", "statuses"],
    supportedUseCases: ["conversation", "proof_citation"],
    antiUseCases: ["statistic", "process", "timeline"],
    visualIntensity: 3,
    dataCompatibility: "none",
    typographyCompatibility: "body",
    durationSweetSpot: { min: 3, max: 10 },
    transitionCompatibility: ["slide_up", "cover"],
    performanceCost: 2,
    fallbackStrategy: "Chat interface",
    examplePrompts: ["Direct message", "Social proof", "User quote", "Notification"]
  },

  // ============================================
  // DIAGRAMS
  // ============================================

  "timeline": {
    componentId: "timeline",
    componentName: "Timeline",
    category: "diagrams",
    importPath: "@/components/diagrams/Timeline",
    requiredProps: ["events"],
    optionalProps: ["horizontal", "milestones", "connectingLine"],
    supportedUseCases: ["timeline", "sequence", "process"],
    antiUseCases: ["statistic", "conversation", "comparison"],
    visualIntensity: 2,
    dataCompatibility: "categorical",
    typographyCompatibility: "mixed",
    durationSweetSpot: { min: 5, max: 20 },
    transitionCompatibility: ["wipe", "reveal", "slide"],
    performanceCost: 2,
    fallbackStrategy: "Progressive event reveal",
    examplePrompts: ["History", "Process steps", "Roadmap", "Chronology"]
  },

  "process-flow": {
    componentId: "process-flow",
    componentName: "Process Flow",
    category: "diagrams",
    importPath: "@/components/diagrams/ProcessFlow",
    requiredProps: ["steps"],
    optionalProps: ["arrows", "direction", "highlightStep"],
    supportedUseCases: ["process", "sequence", "product_flow", "cause_effect"],
    antiUseCases: ["statistic", "comparison", "timeline"],
    visualIntensity: 3,
    dataCompatibility: "categorical",
    typographyCompatibility: "mixed",
    durationSweetSpot: { min: 5, max: 15 },
    transitionCompatibility: ["reveal", "slide", "morph"],
    performanceCost: 3,
    fallbackStrategy: "Staggered step reveal with arrows",
    examplePrompts: ["How it works", "Step by step", "Workflow", "User journey"]
  },

  "comparison-table": {
    componentId: "comparison-table",
    componentName: "Comparison Table",
    category: "diagrams",
    importPath: "@/components/diagrams/ComparisonTable",
    requiredProps: ["items", "attributes"],
    optionalProps: ["highlightRow", "highlightColumn"],
    supportedUseCases: ["comparison", "ranking", "before_after"],
    antiUseCases: ["timeline", "process", "conversation"],
    visualIntensity: 2,
    dataCompatibility: "multivariate",
    typographyCompatibility: "mixed",
    durationSweetSpot: { min: 4, max: 12 },
    transitionCompatibility: ["fade", "reveal"],
    performanceCost: 2,
    fallbackStrategy: "Side by side cards",
    examplePrompts: ["Product comparison", "Before/after", "Pros/cons", "Feature matrix"]
  },

  // ============================================
  // SHAPES / SVG
  // ============================================

  "animated-shape": {
    componentId: "animated-shape",
    componentName: "Animated Shape",
    category: "shapes_svg",
    importPath: "@/components/shapes/AnimatedShape",
    requiredProps: ["shapeType"],
    optionalProps: ["color", "size", "animation", "count"],
    supportedUseCases: ["abstract_concept", "emotional_emphasis"],
    antiUseCases: ["statistic", "comparison", "process"],
    visualIntensity: 3,
    dataCompatibility: "none",
    typographyCompatibility: "none",
    durationSweetSpot: { min: 2, max: 10 },
    transitionCompatibility: ["fade", "scale", "morph"],
    performanceCost: 2,
    fallbackStrategy: "Static shape with fade",
    examplePrompts: ["Abstract background", "Decorative accent", "Section divider", "Visual rhythm"]
  },

  // ============================================
  // BACKGROUNDS
  // ============================================

  "gradient-background": {
    componentId: "gradient-background",
    componentName: "Gradient Background",
    category: "backgrounds",
    importPath: "@/components/backgrounds/GradientBackground",
    requiredProps: ["colors"],
    optionalProps: ["direction", "animationSpeed", "noise"],
    supportedUseCases: ["emotional_emphasis"],
    antiUseCases: [],
    visualIntensity: 1,
    dataCompatibility: "none",
    typographyCompatibility: "none",
    durationSweetSpot: { min: 0, max: 999 },
    transitionCompatibility: ["cross_dissolve"],
    performanceCost: 1,
    fallbackStrategy: "Solid color background",
    examplePrompts: ["Scene background", "Atmosphere setup", "Mood setting"]
  },

  "particle-background": {
    componentId: "particle-background",
    componentName: "Particle Background",
    category: "backgrounds",
    importPath: "@/components/backgrounds/ParticleBackground",
    requiredProps: [],
    optionalProps: ["count", "speed", "color", "size"],
    supportedUseCases: ["emotional_emphasis", "abstract_concept"],
    antiUseCases: [],
    visualIntensity: 2,
    dataCompatibility: "none",
    typographyCompatibility: "none",
    durationSweetSpot: { min: 0, max: 999 },
    transitionCompatibility: ["cross_dissolve"],
    performanceCost: 3,
    fallbackStrategy: "Gradient background",
    examplePrompts: ["Premium atmosphere", "Tech background", "Floating elements"]
  },

  // ============================================
  // 3D COMPONENTS
  // ============================================

  "three-d-hero": {
    componentId: "three-d-hero",
    componentName: "3D Hero Object",
    category: "three_d",
    importPath: "@/components/3d/HeroObject",
    requiredProps: ["model"],
    optionalProps: ["rotation", "lighting", "animation"],
    supportedUseCases: ["abstract_concept", "product_flow", "emotional_emphasis"],
    antiUseCases: ["statistic", "comparison", "process"],
    visualIntensity: 4,
    dataCompatibility: "none",
    typographyCompatibility: "minimal",
    durationSweetSpot: { min: 4, max: 12 },
    transitionCompatibility: ["scale", "iris", "fade"],
    performanceCost: 5,
    fallbackStrategy: "Animated SVG shape",
    examplePrompts: ["Hero shot", "Product visualization", "Abstract concept", "Premium opener"]
  },

  // ============================================
  // NETWORK / INTELLIGENCE VISUALIZATION
  // ============================================

  "intelligence-network": {
    componentId: "intelligence-network",
    componentName: "Intelligence Network",
    category: "diagrams",
    importPath: "@/components/network/IntelligenceNetwork",
    requiredProps: ["nodes", "connections"],
    optionalProps: ["highlightNode", "pulseEffect", "physics"],
    supportedUseCases: ["spatial_system", "hierarchy"],
    antiUseCases: ["statistic", "conversation", "timeline"],
    visualIntensity: 4,
    dataCompatibility: "multivariate",
    typographyCompatibility: "minimal",
    durationSweetSpot: { min: 5, max: 15 },
    transitionCompatibility: ["fade", "scale"],
    performanceCost: 4,
    fallbackStrategy: "Static node diagram",
    examplePrompts: ["System architecture", "Network graph", "Connections", "Ecosystem map"]
  }
};

// ============================================
// INFORMATION TYPE TO COMPONENT MAPPING
// Intelligent component selection engine
// ============================================

export const INFORMATION_TYPE_MAPPING: Record<InformationType, string[]> = {
  statistic: ["metric-card", "stat-burst", "bar-chart"],
  comparison: ["comparison-table", "bar-chart", "dot-plot", "rotating-word-carousel"],
  sequence: ["timeline", "process-flow", "typewriter-segment"],
  transformation: ["process-flow", "area-chart", "rotating-word-carousel"],
  hierarchy: ["intelligence-network", "process-flow", "bar-chart"],
  process: ["process-flow", "timeline", "typewriter-segment"],
  conversation: ["chat-interface", "dm-sequence", "typewriter-segment"],
  spatial_system: ["intelligence-network", "process-flow", "animated-shape"],
  timeline: ["timeline", "line-chart", "area-chart"],
  emotional_emphasis: ["stat-burst", "kinetic-headline", "three-d-hero"],
  proof_citation: ["metric-card", "chat-interface", "dm-sequence"],
  abstract_concept: ["three-d-hero", "animated-shape", "kinetic-headline", "particle-background"],
  product_flow: ["process-flow", "chat-interface", "three-d-hero"],
  before_after: ["comparison-table", "dot-plot", "bar-chart"],
  ranking: ["bar-chart", "dot-plot", "comparison-table"],
  uncertainty: ["line-chart", "area-chart", "dot-plot"],
  cause_effect: ["process-flow", "timeline", "comparison-table"]
};

// ============================================
// COMPONENT SELECTION ENGINE
// ============================================

export function selectOptimalComponent(
  informationType: InformationType,
  priority: number,
  duration: number,
  performanceBudget: number = 3
): string {
  const candidates = INFORMATION_TYPE_MAPPING[informationType] || ["kinetic-headline"];
  
  // Filter by performance budget
  const affordable = candidates.filter(id => {
    const component = VISUAL_COMPONENT_REGISTRY[id];
    return component && component.performanceCost <= performanceBudget;
  });

  // Filter by duration compatibility
  const durationAppropriate = affordable.filter(id => {
    const component = VISUAL_COMPONENT_REGISTRY[id];
    return component && duration >= component.durationSweetSpot.min && duration <= component.durationSweetSpot.max;
  });

  // If high priority, prefer higher visual intensity
  if (priority >= 7) {
    const highImpact = durationAppropriate.filter(id => {
      const component = VISUAL_COMPONENT_REGISTRY[id];
      return component && component.visualIntensity >= 3;
    });
    if (highImpact.length > 0) return highImpact[0];
  }

  // Default to first appropriate candidate
  return durationAppropriate[0] || affordable[0] || candidates[0];
}
