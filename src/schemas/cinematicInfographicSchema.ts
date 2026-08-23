import { z } from "zod";

export const AspectRatioSchema = z.enum(["16:9", "9:16", "1:1"]);
export const InformationPrioritySchema = z.enum(["high", "medium", "low"]);
export const EnergyLevelSchema = z.enum([
  "whisper",
  "calm",
  "steady",
  "elevated",
  "explosive",
]);
export const RevealTypeSchema = z.enum([
  "question",
  "withhold_then_reveal",
  "progressive_build",
  "contrast_cut",
  "before_after",
  "zoom_in_explanation",
  "system_walkthrough",
  "proof_montage",
  "payoff",
]);
export const ShotTypeSchema = z.enum([
  "hero_frame",
  "macro_detail",
  "diagrammatic",
  "data_focus",
  "ui_insert",
  "environmental",
  "comparison",
  "timeline",
  "kinetic_typography",
  "object_reveal",
]);
export const CameraMoveSchema = z.enum([
  "locked",
  "push_in",
  "pull_out",
  "orbit",
  "parallax_drift",
  "tilt_reveal",
  "pan",
  "whip_pan",
  "crane",
  "handheld_sim",
]);
export const CompositionSchema = z.enum([
  "centered_monumental",
  "asymmetric_editorial",
  "rule_of_thirds",
  "deep_layered",
  "minimal_negative_space",
  "dense_information_field",
]);

export const CreativeDirectionSchema = z.object({
  visual_thesis: z
    .string()
    .describe(
      "One sentence: 'clean technical wonder with cinematic restraint'",
    ),
  emotional_promise: z.string().describe("What the viewer should feel overall"),
  editorial_mode: z.enum([
    "documentary",
    "explainer",
    "essayistic",
    "product-cinematic",
  ]),
  aesthetic_keywords: z.array(z.string()).min(3).max(8),
  anti_reference_keywords: z
    .array(z.string())
    .optional()
    .describe("'template SaaS', 'neon slop', etc."),
  motif_system: z
    .array(z.string())
    .describe("Recurring shapes, transitions, materials"),
  material_language: z
    .string()
    .describe("glass, paper, brushed metal, clay, grid-light, etc."),
  lighting_language: z.string().describe("How light behaves in the video"),
  color_dramaturgy: z
    .string()
    .describe("How color changes with story progression"),
  typography_behavior: z
    .string()
    .describe("restrained, assertive, editorial, kinetic"),
  novelty_strategy: z.string().describe("How each section avoids repetition"),
});

export const AudienceCognitionSchema = z.object({
  audience_state_before: z
    .string()
    .describe("What the viewer already thinks/believes"),
  core_question: z.string().describe("The question this video answers"),
  misconceptions_to_break: z.array(z.string()).optional(),
  insight_ladder: z.array(z.string()).min(3).describe("Ordered learning steps"),
  final_takeaway: z.string().describe("The one thing they remember"),
});

export const StoryBeatSchema = z.object({
  beat_id: z.string(),
  purpose: z.string().describe("What this beat accomplishes"),
  question_raised: z.string().optional(),
  answer_delivered: z.string().optional(),
  emotional_shift: z.string().describe("How the viewer's emotion changes"),
  proof_type: z.enum([
    "none",
    "example",
    "mechanism",
    "data",
    "comparison",
    "testimonial",
  ]),
  novelty_source: z
    .string()
    .describe("What makes this beat structurally fresh"),
  contrast_from_previous: z
    .string()
    .describe("How this differs from the last beat"),
});

export const SequenceSchema = z.object({
  sequence_id: z.string(),
  title: z.string(),
  narrative_role: z
    .enum([
      "hook",
      "orientation",
      "problem",
      "mechanism",
      "evidence",
      "comparison",
      "implication",
      "takeaway",
      "cta",
    ])
    .describe("Where this sequence sits in the narrative arc"),
  start_time: z.number(),
  end_time: z.number(),
  energy_curve: z
    .array(EnergyLevelSchema)
    .describe("How energy ebbs and flows"),
  beats: z.array(StoryBeatSchema),
  sequence_visual_strategy: z
    .string()
    .describe("The visual approach for this sequence"),
  transition_logic_in: z.string(),
  transition_logic_out: z.string(),
});

export const InformationBeatSchema = z.object({
  beat_id: z.string(),
  statement: z.string().describe("The core claim in this beat"),
  support_data: z.string().optional(),
  on_screen_priority: InformationPrioritySchema,
  reveal_order: z.number().describe("When this information is revealed"),
  dwell_time: z.number().describe("How long to hold on this information"),
  simplification_rule: z.string().describe("How to keep this readable"),
  proof_asset_needed: z.string().optional(),
});

export const ShotPlanSchema = z.object({
  shot_id: z.string(),
  shot_type: ShotTypeSchema,
  duration: z.number(),
  shot_goal: z.string().describe("One cognitive job for this shot"),
  reveal_type: RevealTypeSchema,
  framing: CompositionSchema,
  camera_move: CameraMoveSchema,
  focal_anchor: z.string().describe("What the eye should track first"),
  foreground_midground_background: z.array(z.string()).min(3).max(3),
  depth_strategy: z.string().describe("How to create visual depth"),
  lighting_cue: z.string(),
  motion_accent: z.string().describe("The key motion moment"),
  surprise_moment: z.string().optional().describe("The unexpected element"),
  hold_reason: z.string().optional().describe("Why we hold on this shot"),
  exit_logic: z.string().describe("How we exit this shot"),
});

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
  "stylized_accent_effects",
  "chart_sparkline",
  "chart_bar",
  "editorial_news",
  "bento_grid",
  "kinetic_typography",
  "counter_number",
  "timeline_sequence",
  "quote_pull",
  "data_card",
]);

export const LayerBlockSchema = z.object({
  block_id: z.string(),
  type: BlockTypeSchema,
  role_in_shot: z.enum([
    "primary_subject",
    "supporting_context",
    "annotation",
    "transition_device",
    "texture",
  ]),
  visual_dominance: z
    .number()
    .min(1)
    .max(5)
    .describe("1=barely visible, 5=dominant focal point"),
  reason_to_exist: z.string().describe("Why this block is necessary"),
  entry_behavior: z.string().describe("How it enters the frame"),
  active_behavior: z.string().describe("Animation while visible"),
  exit_behavior: z.string().describe("How it exits"),
  data_binding: z.string().optional().describe("Data source if applicable"),
  visual_entity_id: z.string().optional().describe("ID of the synthesized/detected visual entity"),
  text_content: z.string().optional(),
  fallback_component: z.string().optional(),
});

export type LayerBlock = z.infer<typeof LayerBlockSchema>;

export const SceneSchema = z.object({
  scene_id: z.string(),
  sequence_id: z.string(),
  start_time: z.number(),
  end_time: z.number(),
  narrative_job: z
    .string()
    .describe("One job only - what does this scene accomplish?"),
  emotional_job: z.string().describe("What feeling does this evoke?"),
  key_reveal: z.string().describe("The single most important reveal"),
  why_this_scene_is_not_generic: z
    .string()
    .describe("Required self-critique: what makes this memorable?"),
  contrast_with_previous_scene: z
    .string()
    .describe("How this differs from what came before"),
  information_beats: z.array(InformationBeatSchema),
  shots: z.array(ShotPlanSchema),
  blocks: z.array(LayerBlockSchema),
  narration_text: z.string(),
  on_screen_text_strategy: z
    .string()
    .describe("How text reinforces or contrasts narration"),
  pacing_note: z.string().describe("Tempo, rhythm, and timing notes"),
  success_criteria: z.string().describe("How we know this scene worked"),
});

export const StyleGuardrailSchema = z.object({
  ban_generic_feature_grid: z
    .boolean()
    .describe("No standard 3-column feature grids"),
  ban_overuse_of_same_transition: z
    .boolean()
    .describe("Limit repeated transitions"),
  ban_centered_everything: z
    .boolean()
    .describe("Varied composition, not just centered"),
  ban_constant_max_energy: z
    .boolean()
    .describe("Pacing needs rest, not just peaks"),
  ban_decorative_motion_without_information: z
    .boolean()
    .describe("Motion must serve meaning"),
  require_scene_contrast: z.boolean().describe("Adjacent scenes must differ"),
  require_single_focal_anchor_per_shot: z
    .boolean()
    .describe("One focal point per shot"),
  require_novelty_every_n_seconds: z
    .number()
    .describe("Novelty interval (6-10s recommended)"),
  require_motif_recurrence: z.boolean().describe("Recurring design elements"),
  require_animation_completion: z
    .boolean()
    .describe("Animated elements must fully complete before scene ends"),
  require_visual_per_n_seconds: z
    .number()
    .optional()
    .describe("Something visual must appear every X seconds"),
  max_consecutive_text_scenes: z
    .number()
    .optional()
    .describe("Maximum text-only scenes in a row"),
  min_transition_types: z
    .number()
    .optional()
    .describe("Minimum unique transition types in video"),
  enforce_transition_for_every_scene: z
    .boolean()
    .describe("Every scene transition must be defined"),
  ban_adjacent_same_category: z
    .boolean()
    .describe("No two scenes in a row using same component category"),
  ban_static_pan: z
    .boolean()
    .describe("No slow panning shots that don't serve narrative"),
});

export const EnhancedStyleGuardrailSchema = z.object({
  ban_generic_feature_grid: z.boolean().default(true),
  ban_overuse_of_same_transition: z.boolean().default(true),
  ban_centered_everything: z.boolean().default(true),
  ban_constant_max_energy: z.boolean().default(true),
  ban_decorative_motion_without_information: z.boolean().default(true),
  require_scene_contrast: z.boolean().default(true),
  require_single_focal_anchor_per_shot: z.boolean().default(true),
  require_novelty_every_n_seconds: z.number().default(6),
  require_motif_recurrence: z.boolean().default(true),
  require_animation_completion: z.boolean().default(true),
  require_visual_per_n_seconds: z.number().optional(),
  max_consecutive_text_scenes: z.number().default(2),
  min_transition_types: z.number().default(3),
  enforce_transition_for_every_scene: z.boolean().default(true),
  ban_adjacent_same_category: z.boolean().default(true),
  ban_static_pan: z.boolean().default(true),
});

export const TransitionSchema = z.object({
  type: z.string().describe("Transition type ID from registry"),
  duration_ms: z.number().describe("Transition duration in milliseconds"),
  energy_impact: z.number().describe("-2 to +2 energy impact"),
  reason: z.string().describe("Why this transition was chosen"),
});

export const NarrativeStructureSchema = z.object({
  hook: z.object({
    text: z.string(),
    duration_estimate: z.number(),
    visual_type: z.string(),
    emotional_target: z.enum(["surprise", "curiosity", "shock", "awe", "engagement"]),
  }),
  context: z.object({
    text: z.string(),
    duration_estimate: z.number(),
    visual_type: z.string(),
    setting_detail: z.string(),
  }),
  problem: z.object({
    text: z.string(),
    duration_estimate: z.number(),
    visual_type: z.string(),
    tension_point: z.string(),
  }),
  evidence: z.object({
    text: z.string(),
    duration_estimate: z.number(),
    scenes: z.array(z.object({
      visual_type: z.string(),
      data_point: z.string(),
      animation_style: z.string(),
    })),
  }),
  takeaway: z.object({
    text: z.string(),
    duration_estimate: z.number(),
    visual_type: z.string(),
    emotional_target: z.enum(["resolution", "call_to_action", "reflection", "memorable"]),
  }),
});

export const VisualTimingMapSchema = z.array(z.object({
  timestamp_start: z.number(),
  timestamp_end: z.number(),
  content_summary: z.string(),
  visual_needed: z.boolean(),
  component_suggestion: z.string().optional(),
  animation_duration_min: z.number(),
  animation_duration_max: z.number(),
}));

export const QualityReviewSchema = z.object({
  clarity_score: z.number().min(1).max(10),
  cinematic_score: z.number().min(1).max(10),
  novelty_score: z.number().min(1).max(10),
  pacing_score: z.number().min(1).max(10),
  anti_generic_score: z.number().min(1).max(10),
  information_density_score: z.number().min(1).max(10),
  visual_coverage_score: z.number().min(0).max(100).optional().describe("Percentage of scenes with visual entities"),
  revision_notes: z.array(z.string()),
});

export const CinematicInfographicSpecV2Schema = z.object({
  metadata: z.object({
    title: z.string(),
    objective: z.string(),
    audience: z.string(),
    tone: z.string(),
    aspect_ratio: AspectRatioSchema,
    duration_target: z.number(),
    brand_style_preset: z.string(),
  }),
  creative_direction: CreativeDirectionSchema,
  sequences: z.array(SequenceSchema),
  scenes: z.array(SceneSchema),
  style_guardrails: StyleGuardrailSchema,
  quality_review: QualityReviewSchema,
});

export type CinematicInfographicSpecV2 = z.infer<
  typeof CinematicInfographicSpecV2Schema
>;

export const GlobalMetadataSchema = z.object({
  title: z.string(),
  objective: z.string(),
  audience: z.string(),
  tone: z.string(),
  pacing_profile: z.string(),
  aspect_ratio: z.enum(["16:9", "9:16", "1:1"]),
  duration_target: z.number(),
  visual_density: z.union([z.number().min(1).max(10), z.string()]),
  complexity_score: z.union([z.number().min(1).max(10), z.string()]),
  brand_style_preset: z.string(),
  narration_strategy: z.string(),
  sound_design_strategy: z.string(),
  color_system: z.union([z.string(), z.record(z.string(), z.string())]),
  typography_system: z.string(),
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
  blocks: z.array(LayerBlockSchema),
  audio_timestamp_start: z.number().optional(),
  audio_timestamp_end: z.number().optional(),
  animation_completion_required: z.boolean().default(true),
  minimum_duration_for_animation: z.number().optional(),
  energy: z.number().min(1).max(10).optional(),
  transition_in_detail: TransitionSchema.optional(),
  transition_out_detail: TransitionSchema.optional(),
});

export const EnhancedScenePlanSchema = z.object({
  scene_id: z.string(),
  start_time: z.number(),
  end_time: z.number(),
  duration: z.number(),
  purpose: z.string(),
  narration_text: z.string().optional(),
  on_screen_text: z.string().optional(),
  visual_summary: z.string(),
  narrative_job: z.string().describe("One job only - what does this scene accomplish?"),
  emotional_job: z.string().describe("What feeling does this evoke?"),
  energy: z.number().min(1).max(10).default(5),
  category: z.string().optional().describe("Component category for contrast checking"),
  transition_in: TransitionSchema.optional(),
  transition_out: TransitionSchema.optional(),
  animation_completion_required: z.boolean().default(true),
  minimum_duration_for_animation: z.number().optional(),
  audio_timestamp_start: z.number().optional(),
  audio_timestamp_end: z.number().optional(),
  blocks: z.array(LayerBlockSchema),
  contrast_with_previous: z.string().optional().describe("How this differs from previous scene"),
  why_not_generic: z.string().optional().describe("What makes this scene memorable"),
  pacing_note: z.string().optional(),
});

export const QualityGatesSchema = z.object({
  readability_check: z.boolean(),
  information_overload_check: z.boolean(),
  contrast_check: z.boolean(),
  timing_check: z.boolean(),
  component_duplication_check: z.boolean(),
  boredom_check: z.boolean(),
  generic_visual_check: z.boolean(),
  premium_polish_check: z.boolean(),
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
  cta: z.string().optional(),
});

export const CinematicInfographicSpecSchema = z.object({
  metadata: GlobalMetadataSchema,
  story_structure: StoryStructureSchema,
  scenes: z.array(ScenePlanSchema),
  quality_gates: QualityGatesSchema,
});

export type CinematicInfographicSpec = z.infer<
  typeof CinematicInfographicSpecSchema
>;

export const EnhancedCinematicInfographicSpecSchema = z.object({
  spec_version: z.string().default("2.0.0"),
  generated_at: z.string(),
  generator: z.string().default("enhanced-pipeline"),
  research_input: z.object({
    narrative_structure: NarrativeStructureSchema,
    visual_timing_map: VisualTimingMapSchema,
    energy_curve: z.array(z.number()),
    scene_count_estimate: z.number(),
    total_duration_estimate: z.number(),
  }).optional(),
  metadata: GlobalMetadataSchema,
  story_structure: StoryStructureSchema,
  style_guardrails: EnhancedStyleGuardrailSchema,
  scenes: z.array(EnhancedScenePlanSchema),
  transitions: z.array(TransitionSchema),
  quality_gates: QualityGatesSchema,
  energy_curve: z.array(z.number()),
  validation: z.object({
    animation_completion_valid: z.boolean(),
    transition_variety_valid: z.boolean(),
    scene_contrast_valid: z.boolean(),
    pacing_valid: z.boolean(),
    warnings: z.array(z.string()),
    errors: z.array(z.string()),
  }),
});

export type EnhancedCinematicInfographicSpec = z.infer<
  typeof EnhancedCinematicInfographicSpecSchema
>;

export type ScenePlan = z.infer<typeof ScenePlanSchema>;
export type EnhancedScenePlan = z.infer<typeof EnhancedScenePlanSchema>;
