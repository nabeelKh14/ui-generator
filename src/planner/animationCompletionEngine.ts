import type { LayerBlock } from "@/schemas/cinematicInfographicSchema";

export interface AnimationTimingConfig {
  componentType: string;
  baseAnimationMs: number;
  holdMs: number;
  completionBufferMs: number;
  canBeCutEarly: boolean;
  description: string;
}

export const ANIMATION_CONFIGS: AnimationTimingConfig[] = [
  {
    componentType: "counter_number",
    baseAnimationMs: 2000,
    holdMs: 500,
    completionBufferMs: 300,
    canBeCutEarly: false,
    description: "Count-up animation must complete for impact",
  },
  {
    componentType: "chart_bar",
    baseAnimationMs: 1800,
    holdMs: 400,
    completionBufferMs: 300,
    canBeCutEarly: false,
    description: "Bars must fully grow before scene ends",
  },
  {
    componentType: "chart_sparkline",
    baseAnimationMs: 1200,
    holdMs: 300,
    completionBufferMs: 200,
    canBeCutEarly: false,
    description: "Sparkline must complete drawing",
  },
  {
    componentType: "timeline_sequence",
    baseAnimationMs: 3000,
    holdMs: 600,
    completionBufferMs: 400,
    canBeCutEarly: false,
    description: "All timeline nodes must appear",
  },
  {
    componentType: "kinetic_typography",
    baseAnimationMs: 1500,
    holdMs: 800,
    completionBufferMs: 200,
    canBeCutEarly: true,
    description: "Words animate in, can cut after reveal",
  },
  {
    componentType: "editorial_news",
    baseAnimationMs: 800,
    holdMs: 1200,
    completionBufferMs: 200,
    canBeCutEarly: true,
    description: "Headline fades in, can hold longer",
  },
  {
    componentType: "quote_pull",
    baseAnimationMs: 600,
    holdMs: 1500,
    completionBufferMs: 200,
    canBeCutEarly: true,
    description: "Quote scales in, needs hold time for reading",
  },
  {
    componentType: "bento_grid",
    baseAnimationMs: 2000,
    holdMs: 500,
    completionBufferMs: 300,
    canBeCutEarly: false,
    description: "All grid cells must animate in",
  },
  {
    componentType: "data_card",
    baseAnimationMs: 1000,
    holdMs: 800,
    completionBufferMs: 200,
    canBeCutEarly: false,
    description: "Card slides in and holds",
  },
  {
    componentType: "smooth_line_graph",
    baseAnimationMs: 2500,
    holdMs: 500,
    completionBufferMs: 300,
    canBeCutEarly: false,
    description: "Line must complete drawing across",
  },
  {
    componentType: "bar_chart_3d",
    baseAnimationMs: 2500,
    holdMs: 600,
    completionBufferMs: 400,
    canBeCutEarly: false,
    description: "3D bars must fully render",
  },
  {
    componentType: "stat_burst_01",
    baseAnimationMs: 800,
    holdMs: 700,
    completionBufferMs: 200,
    canBeCutEarly: true,
    description: "Stat burst pop effect",
  },
  {
    componentType: "chat_ui_sequence",
    baseAnimationMs: 2000,
    holdMs: 800,
    completionBufferMs: 300,
    canBeCutEarly: false,
    description: "Chat messages appear sequentially",
  },
  {
    componentType: "glitch_text",
    baseAnimationMs: 500,
    holdMs: 500,
    completionBufferMs: 100,
    canBeCutEarly: false,
    description: "Glitch effect completes quickly",
  },
  {
    componentType: "typewriter_segment",
    baseAnimationMs: 3000,
    holdMs: 500,
    completionBufferMs: 200,
    canBeCutEarly: false,
    description: "Typewriter must complete text",
  },
  {
    componentType: "rotating_word_carousel",
    baseAnimationMs: 2500,
    holdMs: 500,
    completionBufferMs: 300,
    canBeCutEarly: false,
    description: "All words should cycle through",
  },
  {
    componentType: "hero_3d_object",
    baseAnimationMs: 3000,
    holdMs: 1000,
    completionBufferMs: 500,
    canBeCutEarly: false,
    description: "3D object must fully load and rotate",
  },
  {
    componentType: "physics_falling_objects",
    baseAnimationMs: 2500,
    holdMs: 500,
    completionBufferMs: 300,
    canBeCutEarly: false,
    description: "Physics simulation should settle",
  },
  {
    componentType: "skia_path_draw",
    baseAnimationMs: 2000,
    holdMs: 400,
    completionBufferMs: 200,
    canBeCutEarly: false,
    description: "Path must complete drawing",
  },
  {
    componentType: "audio_waveform",
    baseAnimationMs: 1500,
    holdMs: 500,
    completionBufferMs: 200,
    canBeCutEarly: false,
    description: "Waveform must establish rhythm",
  },
];

export function getAnimationConfig(componentType: string): AnimationTimingConfig | undefined {
  return ANIMATION_CONFIGS.find((c) => c.componentType === componentType);
}

export function calculateMinimumSceneDuration(blocks: LayerBlock[]): number {
  let maxDurationMs = 0;

  for (const block of blocks) {
    const config = ANIMATION_CONFIGS.find((c) => c.componentType === block.type);
    if (config) {
      const totalMs = config.baseAnimationMs + config.holdMs + config.completionBufferMs;
      maxDurationMs = Math.max(maxDurationMs, totalMs);
    } else {
      maxDurationMs = Math.max(maxDurationMs, 2000);
    }
  }

  return Math.max(2, Math.ceil(maxDurationMs / 1000));
}

export function calculateAnimationTimings(
  blocks: LayerBlock[]
): Array<{
  blockId: string;
  type: string;
  startMs: number;
  endMs: number;
  totalMs: number;
  canCutEarly: boolean;
}> {
  const timings: Array<{
    blockId: string;
    type: string;
    startMs: number;
    endMs: number;
    totalMs: number;
    canCutEarly: boolean;
  }> = [];

  let currentMs = 0;

  for (const block of blocks) {
    const config = ANIMATION_CONFIGS.find((c) => c.componentType === block.type);
    const baseMs = config?.baseAnimationMs ?? 1000;
    const holdMs = config?.holdMs ?? 300;
    const bufferMs = config?.completionBufferMs ?? 200;
    const canCutEarly = config?.canBeCutEarly ?? false;

    const startMs = currentMs;
    const animationMs = baseMs + holdMs;
    const endMs = startMs + animationMs + bufferMs;

    timings.push({
      blockId: block.block_id,
      type: block.type,
      startMs,
      endMs,
      totalMs: animationMs,
      canCutEarly,
    });

    currentMs = startMs + baseMs;
  }

  return timings;
}

export interface AnimationCompletionResult {
  valid: boolean;
  minimumDuration: number;
  adjustedDuration?: number;
  reason?: string;
  warnings?: string[];
}

export function enforceAnimationCompletion(
  sceneDuration: number,
  blocks: LayerBlock[],
  audioDuration?: number
): AnimationCompletionResult {
  const minimumDuration = calculateMinimumSceneDuration(blocks);
  const warnings: string[] = [];

  if (audioDuration && sceneDuration < audioDuration) {
    warnings.push(
      `Scene duration (${sceneDuration}s) is shorter than audio segment (${audioDuration}s). Visual may cut before narration ends.`
    );
  }

  if (sceneDuration < minimumDuration) {
    return {
      valid: false,
      minimumDuration,
      adjustedDuration: Math.max(minimumDuration, audioDuration ?? minimumDuration),
      reason: `Scene duration ${sceneDuration}s is too short. Minimum ${minimumDuration}s needed for animations to complete.`,
      warnings,
    };
  }

  const maxHold = Math.max(
    ...blocks.map((b) => {
      const config = ANIMATION_CONFIGS.find((c) => c.componentType === b.type);
      return (config?.holdMs ?? 300) / 1000;
    })
  );

  if (sceneDuration > minimumDuration + maxHold * 2) {
    warnings.push(
      `Scene duration (${sceneDuration}s) is significantly longer than minimum (${minimumDuration}s). Consider trimming.`
    );
  }

  return {
    valid: true,
    minimumDuration,
    warnings: warnings.length > 0 ? warnings : undefined,
  };
}

export const DEFAULT_ANIMATION_DURATION = 2000;
export const DEFAULT_HOLD_DURATION = 500;
export const DEFAULT_BUFFER_DURATION = 200;
