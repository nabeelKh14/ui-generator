import { z } from "zod";

// ============================================
// CINEMATIC INFOGRAPHIC PRODUCTION SPEC
// Version 1.0 - Premium Remotion Video System
// ============================================

export const AspectRatioSchema = z.enum(["16:9", "9:16", "1:1", "4:3", "21:9"]);
export type AspectRatio = z.infer<typeof AspectRatioSchema>;

export const PacingProfileSchema = z.enum([
  "cinematic_slow",
  "editorial_balanced",
  "snappy_tech",
  "rapid_fire",
  "documentary_deliberate"
]);
export type PacingProfile = z.infer<typeof PacingProfileSchema>;

export const VisualDensitySchema = z.enum(["minimal", "balanced", "rich", "dense"]);
export type VisualDensity = z.infer<typeof VisualDensitySchema>;

export const ThreeDPolicySchema = z.enum(["conservative", "moderate", "generous"]);
export type ThreeDPolicy = z.infer<typeof ThreeDPolicySchema>;

export const ToneSchema = z.enum([
  "authoritative_professional",
  "friendly_educational",
  "bold_urgent",
  "sophisticated_luxury",
  "technical_precise",
  "storytelling_narrative"
]);
export type Tone = z.infer<typeof ToneSchema>;

export const TransitionTypeSchema = z.enum([
  "fade",
  "slide_left",
  "slide_right",
  "slide_up",
  "slide_down",
  "wipe",
  "iris",
  "glitch",
  "cross_dissolve",
  "push",
  "cover",
  "reveal",
  "morph",
  "scale",
  "none"
]);
export type TransitionType = z.infer<typeof TransitionTypeSchema>;

export const MotionProfileSchema = z.enum([
  "smooth_slow",
  "snappy_responsive",
  "bouncy_playful",
  "gentle_spring",
  "mechanical_precise",
  "organic_liquid"
]);
export type MotionProfile = z.infer<typeof MotionProfileSchema>;

export const ComponentCategorySchema = z.enum([
  "typography",
  "charts",
  "stat_widgets",
  "ui_chat",
  "diagrams",
  "three_d",
  "physics",
  "lottie_rive",
  "shapes_svg",
  "audio_captions",
  "transitions",
  "backgrounds",
  "accents"
]);
export type ComponentCategory = z.infer<typeof ComponentCategorySchema>;

export const InformationTypeSchema = z.enum([
  "statistic",
  "comparison",
  "sequence",
  "transformation",
  "hierarchy",
  "process",
  "conversation",
  "spatial_system",
  "timeline",
  "emotional_emphasis",
  "proof_citation",
  "abstract_concept",
  "product_flow",
  "before_after",
  "ranking",
  "uncertainty",
  "cause_effect"
]);
export type InformationType = z.infer<typeof InformationTypeSchema>;

export const ChartTypeSchema = z.enum([
  "line",
  "area",
  "bar",
  "column",
  "pie",
  "donut",
  "scatter",
  "candlestick",
  "waterfall",
  "heatmap",
  "histogram",
  "boxplot"
]);
export type ChartType = z.infer<typeof ChartTypeSchema>;

// ============================================
// GLOBAL METADATA
// ============================================

export const ColorSystemSchema = z.object({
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
  neutral: z.array(z.string()).optional()
});

export const TypographySystemSchema = z.object({
  headingFont: z.string(),
  bodyFont: z.string(),
  monoFont: z.string().optional(),
  baseSize: z.number(),
  scaleRatio: z.number(),
  lineHeight: z.number(),
  letterSpacing: z.number()
});

export const GlobalMetadataSchema = z.object({
  title: z.string(),
  objective: z.string(),
  audience: z.string(),
  tone: ToneSchema,
  pacingProfile: PacingProfileSchema,
  aspectRatio: AspectRatioSchema,
  durationTarget: z.number(), // In seconds
  visualDensity: VisualDensitySchema,
  complexityScore: z.number().min(1).max(10),
  brandStylePreset: z.string(),
  narrationStrategy: z.enum(["continuous", "sparse", "punctuated", "none"]),
  soundDesignStrategy: z.enum(["minimal", "atmospheric", "emphatic", "rich", "none"]),
  colorSystem: ColorSystemSchema,
  typographySystem: TypographySystemSchema
});

// ============================================
// STORY STRUCTURE
// ============================================

export const StoryStructureSchema = z.object({
  hook: z.string(),
  context: z.string(),
  problem: z.string(),
  explanation: z.string(),
  evidence: z.string(),
  comparison: z.string().optional(),
  systemModel: z.string().optional(),
  takeaway: z.string(),
  cta: z.string().optional()
});

// ============================================
// VISUAL BLOCKS
// ============================================

export const ChoreographySchema = z.object({
  entrance: z.string(),
  active: z.string(),
  exit: z.string(),
  emphasisTiming: z.array(z.number()) // Frame numbers for emphasis
});

export const RenderDirectivesSchema = z.object({
  zIndex: z.number(),
  safeMargins: z.boolean(),
  motionBlur: z.boolean(),
  springProfile: MotionProfileSchema,
  easing: z.string(),
  staggerOffset: z.number().optional(),
  reducedMotionFallback: z.boolean(),
  performanceRisk: z.number().min(1).max(10)
});

export const DataModelSchema = z.object({
  rawValues: z.array(z.union([z.number(), z.object({})])),
  labels: z.array(z.string()),
  units: z.string().optional(),
  sourceConfidence: z.number().min(0).max(1),
  chartType: ChartTypeSchema.optional(),
  chartReasoning: z.string().optional(),
  highlightValues: z.array(z.number()).optional(),
  comparisonTargets: z.array(z.number()).optional(),
  animationStrategy: z.string()
});

export const VisualBlockSchema = z.object({
  blockId: z.string(),
  type: InformationTypeSchema,
  component: z.string(), // Component ID from registry
  componentReasoning: z.string(),
  startTime: z.number(),
  endTime: z.number(),
  duration: z.number(),
  choreography: ChoreographySchema,
  renderDirectives: RenderDirectivesSchema,
  data: DataModelSchema.optional(),
  content: z.object({
    primary: z.string(),
    secondary: z.string().optional(),
    tertiary: z.string().optional(),
    annotations: z.array(z.string()).optional()
  }),
  fallbackComponent: z.string().optional()
});

// ============================================
// SCENE PLAN
// ============================================

export const SceneSchema = z.object({
  sceneId: z.string(),
  startTime: z.number(),
  endTime: z.number(),
  duration: z.number(),
  purpose: z.string(),
  emotionalFunction: z.string(),
  informationPriority: z.number().min(1).max(10),
  narrationText: z.string().optional(),
  onScreenText: z.object({
    headline: z.string().optional(),
    subhead: z.string().optional(),
    body: z.string().optional(),
    annotations: z.array(z.string()).optional()
  }),
  visualSummary: z.string(),
  transitionIn: TransitionTypeSchema,
  transitionOut: TransitionTypeSchema,
  cameraLanguage: z.enum(["static", "slow_pan", "slow_zoom", "parallax", "dynamic"]),
  motionLanguage: MotionProfileSchema,
  componentStack: z.array(VisualBlockSchema),
  dataRequirements: z.array(z.string()).optional(),
  assetRequirements: z.array(z.string()).optional(),
  audioCues: z.array(z.object({
    time: z.number(),
    type: z.enum(["music", "sfx", "voiceover", "silence"]),
    description: z.string(),
    volume: z.number().min(0).max(1)
  })).optional(),
  successCriteria: z.array(z.string())
});

// ============================================
// QUALITY GATES
// ============================================

export const QualityGatesSchema = z.object({
  readabilityScore: z.number().min(0).max(10),
  informationDensityScore: z.number().min(0).max(10),
  contrastScore: z.number().min(0).max(10),
  timingVarianceScore: z.number().min(0).max(10),
  visualVarietyScore: z.number().min(0).max(10),
  premiumPolishScore: z.number().min(0).max(10),
  warnings: z.array(z.string()),
  errors: z.array(z.string())
});

// ============================================
// ROOT PRODUCTION SPEC
// ============================================

export const CinematicInfographicProductionSpecSchema = z.object({
  specVersion: z.literal("1.0.0"),
  generatedAt: z.string().datetime(),
  generator: z.string(),
  metadata: GlobalMetadataSchema,
  storyStructure: StoryStructureSchema,
  scenes: z.array(SceneSchema),
  qualityGates: QualityGatesSchema,
  stylePreset: z.string()
});

export type CinematicInfographicProductionSpec = z.infer<typeof CinematicInfographicProductionSpecSchema>;
export type Scene = z.infer<typeof SceneSchema>;
export type VisualBlock = z.infer<typeof VisualBlockSchema>;
export type GlobalMetadata = z.infer<typeof GlobalMetadataSchema>;
export type StoryStructure = z.infer<typeof StoryStructureSchema>;
export type QualityGates = z.infer<typeof QualityGatesSchema>;
export type DataModel = z.infer<typeof DataModelSchema>;
export type RenderDirectives = z.infer<typeof RenderDirectivesSchema>;
export type Choreography = z.infer<typeof ChoreographySchema>;
