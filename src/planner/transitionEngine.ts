import {
  TRANSITION_REGISTRY,
  getTransition,
  type TransitionDefinition,
} from "@/registry/transitions";

export interface TransitionContext {
  fromScene?: {
    narrative_job?: string;
    emotional_job?: string;
    energy?: number;
    purpose?: string;
  };
  toScene?: {
    narrative_job?: string;
    emotional_job?: string;
    energy?: number;
    purpose?: string;
  };
  fromEnergy: number;
  toEnergy: number;
  transitionHistory: string[];
  sceneIndex: number;
  totalScenes: number;
}

export interface TransitionResult {
  transition: TransitionDefinition;
  reason: string;
}

const DEFAULT_ENERGY = 5;

function getSceneType(scene?: TransitionContext["fromScene"]): string {
  if (!scene) return "general";

  const job = (scene.narrative_job || scene.emotional_job || "").toLowerCase();

  if (job.includes("hook") || job.includes("impact") || job.includes("shock")) {
    return "high_energy";
  }
  if (job.includes("emotional") || job.includes("quote") || job.includes("reflection")) {
    return "emotional";
  }
  if (job.includes("data") || job.includes("statistic") || job.includes("reveal")) {
    return "data_reveal";
  }
  if (job.includes("timeline") || job.includes("sequence") || job.includes("process")) {
    return "sequential";
  }
  if (job.includes("comparison") || job.includes("versus") || job.includes("contrast")) {
    return "comparison";
  }
  if (job.includes("tech") || job.includes("cyber") || job.includes("digital")) {
    return "tech";
  }
  if (job.includes("ending") || job.includes("takeaway") || job.includes("conclusion")) {
    return "ending";
  }

  return "general";
}

function filterCandidates(
  context: TransitionContext,
  recentlyUsed: Set<string>
): TransitionDefinition[] {
  const { fromEnergy, toEnergy, fromScene, toScene } = context;

  const energyDelta = toEnergy - fromEnergy;
  const fromType = getSceneType(fromScene);
  const toType = getSceneType(toScene);

  return TRANSITION_REGISTRY.filter((t) => {
    if (recentlyUsed.has(t.id)) return false;

    if (t.bad_for.includes(fromType) || t.bad_for.includes(toType)) {
      return false;
    }

    if (energyDelta > 1 && t.energy_impact < -1) return false;
    if (energyDelta < -1 && t.energy_impact > 1) return false;

    return true;
  });
}

function selectByEnergyChange(
  candidates: TransitionDefinition[],
  energyDelta: number
): TransitionDefinition | undefined {
  if (energyDelta > 2) {
    return (
      candidates.find((t) => t.id === "zoom_in") ||
      candidates.find((t) => t.id === "push") ||
      candidates.find((t) => t.id === "flash_white") ||
      candidates[0]
    );
  }

  if (energyDelta < -2) {
    return (
      candidates.find((t) => t.id === "zoom_out") ||
      candidates.find((t) => t.id === "iris_out") ||
      candidates.find((t) => t.id === "fade_to_black") ||
      candidates[0]
    );
  }

  return undefined;
}

function selectBySceneType(
  candidates: TransitionDefinition[],
  fromType: string,
  toType: string
): TransitionDefinition | undefined {
  if (fromType === "emotional" || toType === "emotional") {
    return (
      candidates.find((t) => t.id === "fade") ||
      candidates.find((t) => t.id === "blur_dissolve") ||
      candidates.find((t) => t.id === "scale_fade") ||
      candidates.find((t) => t.type === "fade")
    );
  }

  if (fromType === "sequential" || toType === "sequential") {
    return (
      candidates.find((t) => t.id === "wipe_right") ||
      candidates.find((t) => t.id === "slide_up") ||
      candidates.find((t) => t.type === "wipe")
    );
  }

  if (fromType === "comparison" || toType === "comparison") {
    return (
      candidates.find((t) => t.id === "morph") ||
      candidates.find((t) => t.id === "split_vertical") ||
      candidates.find((t) => t.id === "wipe_left")
    );
  }

  if (fromType === "high_energy" || toType === "high_energy") {
    return (
      candidates.find((t) => t.id === "cut") ||
      candidates.find((t) => t.id === "glitch") ||
      candidates[0]
    );
  }

  if (fromType === "tech" || toType === "tech") {
    return (
      candidates.find((t) => t.id === "glitch") ||
      candidates.find((t) => t.id === "cut") ||
      candidates.find((t) => t.id === "zoom_in")
    );
  }

  if (fromType === "ending" || toType === "ending") {
    return (
      candidates.find((t) => t.id === "fade_to_black") ||
      candidates.find((t) => t.id === "iris_out") ||
      candidates.find((t) => t.type === "fade")
    );
  }

  return undefined;
}

function buildReason(
  transition: TransitionDefinition,
  context: TransitionContext,
  fromType: string,
  toType: string
): string {
  const energyDelta = context.toEnergy - context.fromEnergy;

  if (Math.abs(energyDelta) > 2) {
    const direction = energyDelta > 0 ? "increase" : "decrease";
    return `${transition.name} selected to match ${direction} in energy (${context.fromEnergy} -> ${context.toEnergy})`;
  }

  if (fromType !== "general" || toType !== "general") {
    return `${transition.name} selected for ${fromType} -> ${toType} scene transition`;
  }

  return `${transition.name} selected as default smooth transition`;
}

export function selectTransition(context: TransitionContext): TransitionResult {
  const { fromEnergy, toEnergy, transitionHistory, sceneIndex, totalScenes } = context;

  const fromType = getSceneType(context.fromScene);
  const toType = getSceneType(context.toScene);
  const energyDelta = toEnergy - fromEnergy;

  const recentlyUsed = new Set(transitionHistory.slice(-3));
  let candidates = filterCandidates(context, recentlyUsed);

  if (candidates.length === 0) {
    candidates = TRANSITION_REGISTRY.filter((t) => !recentlyUsed.has(t.id));
  }

  if (candidates.length === 0) {
    const fallback = getTransition("fade")!;
    return { transition: fallback, reason: "Fallback to safe fade" };
  }

  let selected: TransitionDefinition | undefined;

  if (sceneIndex === 0) {
    selected = candidates.find((t) => t.id === "fade_from_black") || candidates[0];
    return { transition: selected, reason: "Opening scene starts from black" };
  }

  if (sceneIndex === totalScenes - 1) {
    selected = candidates.find((t) => t.id === "fade_to_black") || candidates[0];
    return { transition: selected, reason: "Final scene ends to black" };
  }

  selected = selectByEnergyChange(candidates, energyDelta);

  if (!selected) {
    selected = selectBySceneType(candidates, fromType, toType);
  }

  if (!selected) {
    selected = candidates[0];
  }

  return {
    transition: selected,
    reason: buildReason(selected, context, fromType, toType),
  };
}

export function selectTransitionsForScenes(
  scenes: Array<{
    narrative_job?: string;
    emotional_job?: string;
    energy?: number;
  }>,
  energyCurve: number[]
): TransitionResult[] {
  const results: TransitionResult[] = [];
  const history: string[] = [];

  for (let i = 0; i < scenes.length; i++) {
    const fromScene = scenes[i - 1];
    const toScene = scenes[i];

    const fromEnergy = energyCurve[i - 1] ?? DEFAULT_ENERGY;
    const toEnergy = energyCurve[i] ?? DEFAULT_ENERGY;

    const result = selectTransition({
      fromScene,
      toScene,
      fromEnergy,
      toEnergy,
      transitionHistory: history,
      sceneIndex: i,
      totalScenes: scenes.length,
    });

    results.push(result);
    history.push(result.transition.id);
  }

  return results;
}

export function validateTransitionVariety(
  transitions: string[],
  totalScenes: number
): { valid: boolean; uniqueCount: number; required: number; message?: string } {
  const uniqueTransitions = new Set(transitions);
  const minRequired = Math.min(3, Math.max(1, Math.floor(totalScenes / 3)));

  if (totalScenes > 4 && uniqueTransitions.size < minRequired) {
    return {
      valid: false,
      uniqueCount: uniqueTransitions.size,
      required: minRequired,
      message: `Video has ${totalScenes} scenes but only ${uniqueTransitions.size} unique transitions. Need at least ${minRequired} different transition types.`,
    };
  }

  return {
    valid: true,
    uniqueCount: uniqueTransitions.size,
    required: minRequired,
  };
}

export function ensureMinimumTransitionVariety(
  transitions: string[],
  totalScenes: number
): string[] {
  const validation = validateTransitionVariety(transitions, totalScenes);

  if (validation.valid) {
    return transitions;
  }

  const needed = validation.required - validation.uniqueCount;
  const result = [...transitions];

  const transitionPool = TRANSITION_REGISTRY
    .filter((t) => !transitions.includes(t.id))
    .map((t) => t.id);

  for (let i = 0; i < needed && transitionPool.length > 0; i++) {
    const idx = Math.floor(Math.random() * transitionPool.length);
    const newTransition = transitionPool.splice(idx, 1)[0];
    const insertIdx = Math.floor((i + 1) * (result.length / (needed + 1)));
    result[insertIdx] = newTransition;
  }

  return result;
}
