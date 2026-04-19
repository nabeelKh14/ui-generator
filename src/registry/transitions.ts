export interface TransitionDefinition {
  id: string;
  name: string;
  duration_ms: number;
  type: "fade" | "wipe" | "zoom" | "glitch" | "morph" | "slide" | "flash" | "special" | "cut";
  energy_impact: -2 | -1 | 0 | 1 | 2;
  best_for: string[];
  bad_for: string[];
  description: string;
}

export const TRANSITION_REGISTRY: TransitionDefinition[] = [
  {
    id: "fade",
    name: "Cross Dissolve",
    duration_ms: 400,
    type: "fade",
    energy_impact: 0,
    best_for: ["general", "emotional", "all"],
    bad_for: [],
    description: "Smooth crossfade between scenes. Safe, universal choice.",
  },
  {
    id: "cut",
    name: "Hard Cut",
    duration_ms: 0,
    type: "cut",
    energy_impact: 1,
    best_for: ["high_energy", "contrast", "impact"],
    bad_for: ["emotional", "subtle"],
    description: "Instant cut. Creates sharp contrast and energy.",
  },
  {
    id: "wipe_right",
    name: "Wipe Right",
    duration_ms: 350,
    type: "wipe",
    energy_impact: 0,
    best_for: ["sequential", "timeline", "progression"],
    bad_for: ["emotional", "nostalgic"],
    description: "New scene wipes in from left. Good for sequential content.",
  },
  {
    id: "wipe_left",
    name: "Wipe Left",
    duration_ms: 350,
    type: "wipe",
    energy_impact: 0,
    best_for: ["sequential", "timeline", "regression"],
    bad_for: ["emotional", "nostalgic"],
    description: "New scene wipes in from right. Good for reverse order.",
  },
  {
    id: "wipe_up",
    name: "Wipe Up",
    duration_ms: 350,
    type: "wipe",
    energy_impact: 0,
    best_for: ["sequential", "building", "reveal"],
    bad_for: ["emotional"],
    description: "New scene wipes upward. Good for building tension.",
  },
  {
    id: "wipe_down",
    name: "Wipe Down",
    duration_ms: 350,
    type: "wipe",
    energy_impact: 0,
    best_for: ["sequential", "release", "conclusion"],
    bad_for: ["emotional"],
    description: "New scene wipes downward. Good for releasing tension.",
  },
  {
    id: "zoom_in",
    name: "Zoom In",
    duration_ms: 300,
    type: "zoom",
    energy_impact: 1,
    best_for: ["emphasis", "data_reveal", "focus"],
    bad_for: ["general", "slow"],
    description: "Camera zooms into scene. Great for emphasis.",
  },
  {
    id: "zoom_out",
    name: "Zoom Out",
    duration_ms: 300,
    type: "zoom",
    energy_impact: -1,
    best_for: ["reveal_context", "pull_back"],
    bad_for: [],
    description: "Camera zooms out from scene. Good for context reveal.",
  },
  {
    id: "glitch",
    name: "Glitch",
    duration_ms: 200,
    type: "glitch",
    energy_impact: 2,
    best_for: ["tech", "cyber", "disruption", "shock"],
    bad_for: ["emotional", "calm", "nostalgic"],
    description: "Digital glitch effect. High energy, disruptive.",
  },
  {
    id: "blur_dissolve",
    name: "Blur Dissolve",
    duration_ms: 500,
    type: "fade",
    energy_impact: 0,
    best_for: ["dreamy", "emotional", "transition"],
    bad_for: ["fast_paced", "tech"],
    description: "Fade through blur. Dreamy, soft transition.",
  },
  {
    id: "iris_in",
    name: "Iris In",
    duration_ms: 400,
    type: "special",
    energy_impact: -1,
    best_for: ["nostalgic", "film", "memories"],
    bad_for: ["tech", "modern"],
    description: "Old film iris effect opening. Nostalgic feel.",
  },
  {
    id: "iris_out",
    name: "Iris Out",
    duration_ms: 400,
    type: "special",
    energy_impact: -1,
    best_for: ["nostalgic", "film", "ending"],
    bad_for: ["tech", "modern"],
    description: "Old film iris effect closing. Nostalgic ending.",
  },
  {
    id: "push",
    name: "Push",
    duration_ms: 300,
    type: "slide",
    energy_impact: 1,
    best_for: ["sequential", "dynamic"],
    bad_for: ["emotional", "subtle"],
    description: "Scene pushes the previous one out. Energetic.",
  },
  {
    id: "morph",
    name: "Morph",
    duration_ms: 600,
    type: "morph",
    energy_impact: 0,
    best_for: ["data_to_text", "comparison", "transformation"],
    bad_for: ["fast_paced", "simple"],
    description: "Shapes morph between scenes. Smooth transformation.",
  },
  {
    id: "flash_white",
    name: "Flash White",
    duration_ms: 100,
    type: "flash",
    energy_impact: 2,
    best_for: ["impact", "revelation", "big_moment"],
    bad_for: ["subtle", "calm", "continuous"],
    description: "Flash of white. Moment of impact or revelation.",
  },
  {
    id: "flash_red",
    name: "Flash Red",
    duration_ms: 150,
    type: "flash",
    energy_impact: 2,
    best_for: ["danger", "warning", "alert", "shock"],
    bad_for: ["calm", "positive", "continuous"],
    description: "Flash of red. Danger or warning moment.",
  },
  {
    id: "slide_up",
    name: "Slide Up",
    duration_ms: 300,
    type: "slide",
    energy_impact: 0,
    best_for: ["sequential", "list", "steps"],
    bad_for: ["emotional", "impact"],
    description: "Scene slides up. Clean sequential movement.",
  },
  {
    id: "slide_down",
    name: "Slide Down",
    duration_ms: 300,
    type: "slide",
    energy_impact: 0,
    best_for: ["sequential", "steps", "reverse"],
    bad_for: ["emotional", "impact"],
    description: "Scene slides down. Clean sequential movement.",
  },
  {
    id: "scale_fade",
    name: "Scale Fade",
    duration_ms: 400,
    type: "fade",
    energy_impact: 0,
    best_for: ["quote", "emphasis", "title"],
    bad_for: ["fast_paced"],
    description: "Scale up while fading in. Elegant emphasis.",
  },
  {
    id: "draw_line",
    name: "Draw Line",
    duration_ms: 500,
    type: "special",
    energy_impact: 0,
    best_for: ["timeline", "reveal", "construction"],
    bad_for: ["emotional", "tear_down"],
    description: "Line draws across screen to reveal. Construction feel.",
  },
  {
    id: "spin",
    name: "Spin",
    duration_ms: 400,
    type: "special",
    energy_impact: 1,
    best_for: ["transition", "dynamic", "turning_point"],
    bad_for: ["subtle", "slow", "continuous"],
    description: "Scene spins during transition. Dynamic turning point.",
  },
  {
    id: "fade_to_black",
    name: "Fade to Black",
    duration_ms: 500,
    type: "fade",
    energy_impact: -1,
    best_for: ["ending", "pause", "section_break"],
    bad_for: ["continuous", "fast"],
    description: "Full fade to black. Scene ending or pause.",
  },
  {
    id: "fade_from_black",
    name: "Fade from Black",
    duration_ms: 500,
    type: "fade",
    energy_impact: 0,
    best_for: ["beginning", "opening", "start"],
    bad_for: ["continuous"],
    description: "Fade up from black. Scene beginning or opening.",
  },
  {
    id: "split_horizontal",
    name: "Split Horizontal",
    duration_ms: 350,
    type: "special",
    energy_impact: 0,
    best_for: ["comparison", "reveal", "before_after"],
    bad_for: ["emotional", "subtle"],
    description: "Screen splits horizontally. Good for comparisons.",
  },
  {
    id: "split_vertical",
    name: "Split Vertical",
    duration_ms: 350,
    type: "special",
    energy_impact: 0,
    best_for: ["comparison", "versus", "side_by_side"],
    bad_for: ["emotional", "subtle"],
    description: "Screen splits vertically. Good for versus layouts.",
  },
];

export function getTransition(id: string): TransitionDefinition | undefined {
  return TRANSITION_REGISTRY.find((t) => t.id === id);
}

export function getTransitionsByType(type: TransitionDefinition["type"]): TransitionDefinition[] {
  return TRANSITION_REGISTRY.filter((t) => t.type === type);
}

export function getTransitionsForEnergy(energyImpact: number): TransitionDefinition[] {
  return TRANSITION_REGISTRY.filter((t) => t.energy_impact === energyImpact);
}

export function getTransitionsForSceneType(sceneType: string): TransitionDefinition[] {
  return TRANSITION_REGISTRY.filter(
    (t) => t.best_for.includes(sceneType) || t.best_for.includes("all")
  );
}
