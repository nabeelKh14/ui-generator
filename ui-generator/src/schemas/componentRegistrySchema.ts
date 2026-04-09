import { z } from "zod";

export const ComponentRegistryEntrySchema = z.object({
  component_id: z.string(),
  component_name: z.string(),
  category: z.enum([
    "typography", "charts", "stat_widgets", "ui_chat", "diagrams", "3d", "physics", 
    "lottie_rive", "shapes_svg", "audio_captions", "transitions", "backgrounds", "accents_polish"
  ]),
  import_path: z.string(),
  required_props: z.record(z.string(), z.string()),
  optional_props: z.record(z.string(), z.string()),
  supported_use_cases: z.array(z.string()),
  anti_use_cases: z.array(z.string()),
  visual_intensity: z.number().min(1).max(10),
  data_compatibility: z.boolean(),
  typography_compatibility: z.boolean(),
  duration_sweet_spot: z.string(),
  transition_compatibility: z.array(z.string()),
  performance_cost: z.enum(["low", "medium", "high"]),
  fallback_strategy: z.string(),
  example_prompts: z.array(z.string()),
  sample_scene_json: z.any(),
  sample_rendered_intent: z.string()
});

export type ComponentRegistryEntry = z.infer<typeof ComponentRegistryEntrySchema>;

export const ComponentRegistrySchema = z.record(z.string(), ComponentRegistryEntrySchema);
export type ComponentRegistry = z.infer<typeof ComponentRegistrySchema>;
