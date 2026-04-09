import { CinematicInfographicProductionSpec, Scene, VisualBlock, InformationType } from "../schemas/CinematicInfographicSpec";
import { VISUAL_COMPONENT_REGISTRY, selectOptimalComponent } from "../component-registry/visualCapabilityRegistry";

// ============================================
// SCENE PLANNING RULES ENGINE
// Premium quality enforcement system
// ============================================

export interface ValidationResult {
  valid: boolean;
  score: number;
  warnings: string[];
  errors: string[];
}

export interface PlanningRule {
  id: string;
  description: string;
  severity: "warning" | "error";
  check: (spec: CinematicInfographicProductionSpec) => boolean;
}

// ============================================
// PREMIUM QUALITY STANDARDS
// These rules define what makes a video NOT generic
// ============================================

export const QUALITY_RULES: PlanningRule[] = [
  // Structure rules
  {
    id: "has-clear-hook",
    description: "Video must have a clear hook scene",
    severity: "error",
    check: (spec) => spec.scenes.length > 0 && spec.storyStructure.hook.length > 0
  },
  {
    id: "minimum-scene-count",
    description: "At least 3 scenes required",
    severity: "error",
    check: (spec) => spec.scenes.length >= 3
  },
  {
    id: "maximum-scene-count",
    description: "Maximum 20 scenes recommended",
    severity: "warning",
    check: (spec) => spec.scenes.length <= 20
  },
  
  // Visual variety rules
  {
    id: "component-variety",
    description: "No single component should appear in more than 40% of scenes",
    severity: "warning",
    check: (spec) => {
      const componentCounts: Record<string, number> = {};
      let totalBlocks = 0;
      
      spec.scenes.forEach(scene => {
        scene.componentStack.forEach(block => {
          componentCounts[block.component] = (componentCounts[block.component] || 0) + 1;
          totalBlocks++;
        });
      });
      
      return !Object.values(componentCounts).some(count => count / totalBlocks > 0.4);
    }
  },
  {
    id: "no-duplicate-scene-types",
    description: "No two adjacent scenes should use the same primary component",
    severity: "warning",
    check: (spec) => {
      for (let i = 1; i < spec.scenes.length; i++) {
        const prevPrimary = spec.scenes[i-1].componentStack[0]?.component;
        const currPrimary = spec.scenes[i].componentStack[0]?.component;
        if (prevPrimary === currPrimary) return false;
      }
      return true;
    }
  },
  {
    id: "minimum-component-variety",
    description: "At least 3 different component types must be used",
    severity: "error",
    check: (spec) => {
      const components = new Set<string>();
      spec.scenes.forEach(scene => {
        scene.componentStack.forEach(block => components.add(block.component));
      });
      return components.size >= 3;
    }
  },

  // Data visualization rules
  {
    id: "data-with-component",
    description: "Data heavy content must use charts or metrics",
    severity: "warning",
    check: (spec) => {
      const dataScenes = spec.scenes.filter(s => 
        s.componentStack.some(b => b.data && b.data.rawValues.length > 0)
      );
      return dataScenes.every(scene => 
        scene.componentStack.some(block => 
          block.component.includes("chart") || 
          block.component.includes("metric") || 
          block.component.includes("stat")
        )
      );
    }
  },
  {
    id: "no-bullet-dumps",
    description: "No scene should have more than 3 text blocks",
    severity: "error",
    check: (spec) => !spec.scenes.some(scene => 
      scene.componentStack.filter(b => 
        b.component.includes("headline") || 
        b.component.includes("typewriter")
      ).length > 3
    )
  },

  // Motion rules
  {
    id: "transitions-specified",
    description: "All scenes must have specified transitions",
    severity: "error",
    check: (spec) => !spec.scenes.some(scene => 
      scene.transitionIn === "none" && scene.transitionOut === "none"
    )
  },
  {
    id: "choreography-specified",
    description: "All visual blocks must have choreography",
    severity: "error",
    check: (spec) => !spec.scenes.some(scene => 
      scene.componentStack.some(block => 
        !block.choreography.entrance || !block.choreography.exit
      )
    )
  },
  {
    id: "transition-variety",
    description: "Don't use the same transition for every scene",
    severity: "warning",
    check: (spec) => {
      const transitions = new Set(spec.scenes.map(s => s.transitionIn));
      return transitions.size >= 2;
    }
  },

  // Pacing rules
  {
    id: "pacing-variety",
    description: "Scene durations should vary by at least 20%",
    severity: "warning",
    check: (spec) => {
      if (spec.scenes.length < 3) return true;
      const durations = spec.scenes.map(s => s.duration);
      const avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;
      return durations.some(d => Math.abs(d - avgDuration) / avgDuration > 0.2);
    }
  },
  {
    id: "no-monotonous-pacing",
    description: "Avoid scenes of identical duration in sequence",
    severity: "warning",
    check: (spec) => {
      for (let i = 1; i < spec.scenes.length; i++) {
        if (Math.abs(spec.scenes[i].duration - spec.scenes[i-1].duration) < 0.3) {
          return false;
        }
      }
      return true;
    }
  },

  // Premium quality rules
  {
    id: "has-emphasis-moments",
    description: "At least one high-impact moment required",
    severity: "warning",
    check: (spec) => spec.scenes.some(scene => 
      scene.informationPriority >= 9 ||
      scene.componentStack.some(b => VISUAL_COMPONENT_REGISTRY[b.component]?.visualIntensity >= 4)
    )
  },
  {
    id: "visual-escalation",
    description: "Visual intensity should build towards climax",
    severity: "warning",
    check: (spec) => {
      if (spec.scenes.length < 3) return true;
      const midpoint = Math.floor(spec.scenes.length / 2);
      const firstHalfIntensity = spec.scenes.slice(0, midpoint).reduce((sum, s) => 
        sum + s.componentStack.reduce((sumb, b) => 
          sumb + (VISUAL_COMPONENT_REGISTRY[b.component]?.visualIntensity || 1), 0
        ), 0
      );
      const secondHalfIntensity = spec.scenes.slice(midpoint).reduce((sum, s) => 
        sum + s.componentStack.reduce((sumb, b) => 
          sumb + (VISUAL_COMPONENT_REGISTRY[b.component]?.visualIntensity || 1), 0
        ), 0
      );
      return secondHalfIntensity >= firstHalfIntensity;
    }
  },

  // Anti-pattern rules
  {
    id: "no-gradient-only-scenes",
    description: "Avoid scenes with only background and text",
    severity: "warning",
    check: (spec) => !spec.scenes.every(scene => 
      scene.componentStack.length <= 2 && 
      scene.componentStack.some(b => b.component.includes("background"))
    )
  },
  {
    id: "no-empty-text",
    description: "All text fields must have meaningful content",
    severity: "error",
    check: (spec) => !spec.scenes.some(scene => 
      (!scene.onScreenText.headline || scene.onScreenText.headline.length < 3) && 
      (!scene.onScreenText.body || scene.onScreenText.body.length < 10) &&
      (!scene.narrationText || scene.narrationText.length < 20)
    )
  },
  {
    id: "data-with-units",
    description: "All data values must have units specified",
    severity: "warning",
    check: (spec) => !spec.scenes.some(scene => 
      scene.componentStack.some(block => 
        block.data && 
        block.data.rawValues.length > 0 && 
        !block.data.units
      )
    )
  }
];

// ============================================
// BANNED PATTERNS
// Patterns that make videos look generic or cheap
// ============================================

export const BANNED_PATTERNS = [
  { id: "centered-text-only", description: "Only centered text on gradient background" },
  { id: "random-stock-icons", description: "Generic icons with no specific meaning" },
  { id: "repetitive-lower-thirds", description: "Same lower third style on every scene" },
  { id: "powerpoint-bullets", description: "Simple bullet point lists" },
  { id: "constant-3d", description: "3D effects used without narrative purpose" },
  { id: "meaningless-effects", description: "Flashy effects that don't support information" },
  { id: "default-transitions", description: "Same transition used for everything" },
  { id: "caption-only-scenes", description: "Scenes with nothing but captions" },
  { id: "uniform-pacing", description: "Every scene exactly the same duration" },
  { id: "overcrowded-layout", description: "More than 4 elements on screen at once" }
];

// ============================================
// VALIDATION ENGINE
// ============================================

export function validateProductionSpec(spec: CinematicInfographicProductionSpec): ValidationResult {
  const warnings: string[] = [];
  const errors: string[] = [];
  
  QUALITY_RULES.forEach(rule => {
    if (!rule.check(spec)) {
      if (rule.severity === "error") {
        errors.push(`❌ ${rule.description}`);
      } else {
        warnings.push(`⚠️ ${rule.description}`);
      }
    }
  });

  // Calculate quality score
  const passedRules = QUALITY_RULES.filter(r => r.check(spec)).length;
  const totalRules = QUALITY_RULES.length;
  const score = Math.round((passedRules / totalRules) * 100);

  return {
    valid: errors.length === 0,
    score,
    warnings,
    errors
  };
}

// ============================================
// SCENE PLANNING RECOMMENDATIONS
// ============================================

export function recommendComponent(
  informationType: InformationType,
  scenePurpose: string,
  priority: number,
  duration: number
): string {
  return selectOptimalComponent(informationType, priority, duration);
}

export function recommendTransition(
  sceneIndex: number,
  totalScenes: number,
  visualIntensity: number
): { in: string; out: string } {
  const isFirst = sceneIndex === 0;
  const isLast = sceneIndex === totalScenes - 1;
  const isClimax = sceneIndex === Math.floor(totalScenes * 0.7);

  if (isFirst) {
    return { in: "fade", out: "cross_dissolve" };
  }
  
  if (isLast) {
    return { in: "cross_dissolve", out: "fade" };
  }

  if (isClimax || visualIntensity >= 4) {
    return { in: "scale", out: "slide" };
  }

  const transitions = ["cross_dissolve", "slide", "reveal", "cover"];
  const randomIndex = sceneIndex % transitions.length;
  
  return { 
    in: transitions[randomIndex], 
    out: transitions[(randomIndex + 1) % transitions.length] 
  };
}

export function recommendDuration(
  informationType: InformationType,
  complexity: number
): number {
  const baseDurations: Record<InformationType, number> = {
    statistic: 3,
    comparison: 5,
    sequence: 6,
    transformation: 5,
    hierarchy: 6,
    process: 7,
    conversation: 8,
    spatial_system: 8,
    timeline: 8,
    emotional_emphasis: 3,
    proof_citation: 4,
    abstract_concept: 5,
    product_flow: 7,
    before_after: 5,
    ranking: 5,
    uncertainty: 6,
    cause_effect: 6
  };

  return baseDurations[informationType] * (0.8 + complexity * 0.2);
}
