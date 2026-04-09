import { z } from "zod";

export const BlockTypeSchema = z.enum([
  "chart",
  "metric_card",
  "stat_burst",
  "kinetic_headline",
  "typewriter_segment",
  "rotating_word_carousel",
  "chat_ui",
  "dm_sequence",
  "timeline",
  "comparison_table",
  "process_diagram",
  "arrow_flow",
  "icon_cluster",
  "map",
  "animated_svg_shape",
  "progress_bar",
  "hero_3d_object",
  "physics_moment",
  "lottie_insert",
  "skia_draw_sequence",
  "audio_waveform",
  "captions",
  "emoji_reaction_layer",
  "stylized_accent_effects"
]);

export const ComponentIntentSchema = z.object({
  chosen_component: z.string(),
  reasoning: z.string().describe("Why this component is best for this beat"),
  entrance_choreography: z.string(),
  active_animation_behavior: z.string(),
  exit_choreography: z.string(),
  emphasis_timing: z.number().optional().describe("When the emphasis happens in seconds"),
  fallback_component: z.string().optional()
});

export const RenderingDirectivesSchema = z.object({
  z_index_layers: z.array(z.string()).optional(),
  safe_margins: z.string().optional(),
  background_system: z.string().optional(),
  motion_blur_rules: z.string().optional(),
  spring_profile: z.string().optional(),
  interpolation_profile: z.string().optional(),
  easing: z.string().optional(),
  sequencing_offsets: z.number().optional(),
  reduced_motion_fallback: z.string().optional(),
  performance_risk_score: z.number().min(1).max(10).optional()
});

export const DataModelSchema = z.object({
  raw_values: z.array(z.number()),
  labels: z.array(z.string()),
  units: z.string().optional(),
  source_confidence: z.string().optional(),
  chart_type: z.string(),
  chart_reasoning: z.string(),
  highlight_values: z.array(z.number()).optional(),
  comparison_targets: z.array(z.number()).optional(),
  animation_strategy: z.string()
});

export const VisualBlockSchema = z.object({
  block_id: z.string(),
  type: BlockTypeSchema,
  intent: ComponentIntentSchema,
  rendering: RenderingDirectivesSchema.optional(),
  data: DataModelSchema.optional(),
  text_content: z.string().optional()
});

export const ScenePlanSchema = z.object({
  scene_id: z.string(),
  start_time: z.number(),
  end_time: z.number(),
  duration: z.number(),
  purpose: z.string(),
  narration_text: z.string(),
  on_screen_text: z.string().optional(),
  visual_summary: z.string(),
  emotional_function: z.string(),
  information_priority: z.enum(["high", "medium", "low"]),
  transition_in: z.string(),
  transition_out: z.string(),
  camera_language: z.string(),
  motion_language: z.string(),
  component_stack: z.array(z.string()),
  data_requirements: z.string().optional(),
  asset_requirements: z.string().optional(),
  audio_cues: z.string().optional(),
  success_criteria: z.string(),
  blocks: z.array(VisualBlockSchema)
});

export const QualityGatesSchema = z.object({
  readability_check: z.boolean(),
  information_overload_check: z.boolean(),
  contrast_check: z.boolean(),
  timing_check: z.boolean(),
  component_duplication_check: z.boolean(),
  boredom_check: z.boolean(),
  generic_visual_check: z.boolean(),
  premium_polish_check: z.boolean()
});

export const StoryStructureSchema = z.object({
  hook: z.string(),
  context: z.string(),
  problem: z.string(),
  explanation: z.string(),
  evidence: z.string(),
  comparison: z.string().optional(),
  system_model: z.string().optional(),
  takeaway: z.string(),
  cta: z.string().optional()
});

export const GlobalMetadataSchema = z.object({
  title: z.string(),
  objective: z.string(),
  audience: z.string(),
  tone: z.string(),
  pacing_profile: z.string(),
  aspect_ratio: z.enum(["16:9", "9:16", "1:1"]),
  duration_target: z.number().describe("Target duration in seconds"),
  visual_density: z.number().min(1).max(10),
  complexity_score: z.number().min(1).max(10),
  brand_style_preset: z.string(),
  narration_strategy: z.string(),
  sound_design_strategy: z.string(),
  color_system: z.string(),
  typography_system: z.string()
});

export const CinematicInfographicSpecSchema = z.object({
  metadata: GlobalMetadataSchema,
  story_structure: StoryStructureSchema,
  scenes: z.array(ScenePlanSchema),
  quality_gates: QualityGatesSchema
});

export type CinematicInfographicSpec = z.infer<typeof CinematicInfographicSpecSchema>;
