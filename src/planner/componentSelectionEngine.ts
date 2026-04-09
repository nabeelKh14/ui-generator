import { InformationType } from "../schemas/CinematicInfographicSpec";
import { VISUAL_COMPONENT_REGISTRY, INFORMATION_TYPE_MAPPING } from "../component-registry/visualCapabilityRegistry";

export interface SelectionCriteria {
  informationType: InformationType;
  priority: number;
  duration: number;
  performanceBudget?: number;
  visualIntensity?: number;
  stylePreset?: string;
}

export interface ComponentRecommendation {
  componentId: string;
  confidence: number;
  reasoning: string;
  alternatives: string[];
}

/**
 * Intelligent component selection engine that chooses the optimal visual treatment
 * based on multiple factors
 */
export function selectComponent(criteria: SelectionCriteria): ComponentRecommendation {
  const {
    informationType,
    priority,
    duration,
    performanceBudget = 3,
    visualIntensity = 2,
    stylePreset = "data-documentary"
  } = criteria;

  // Get candidates for this information type
  const candidates = INFORMATION_TYPE_MAPPING[informationType] || ["kinetic-headline"];
  
  // Score each candidate
  const scored = candidates.map(componentId => {
    const component = VISUAL_COMPONENT_REGISTRY[componentId];
    if (!component) return { componentId, score: 0, reasoning: "Component not found" };

    let score = 50; // Base score
    const reasoning: string[] = [];

    // Performance budget check
    if (component.performanceCost <= performanceBudget) {
      score += 20;
      reasoning.push("Within performance budget");
    } else {
      score -= 20;
      reasoning.push("Exceeds performance budget");
    }

    // Duration compatibility
    if (duration >= component.durationSweetSpot.min && duration <= component.durationSweetSpot.max) {
      score += 15;
      reasoning.push("Good duration fit");
    } else if (duration >= component.durationSweetSpot.min * 0.5 && duration <= component.durationSweetSpot.max * 1.5) {
      score += 5;
      reasoning.push("Acceptable duration fit");
    } else {
      score -= 10;
      reasoning.push("Poor duration fit");
    }

    // Priority matching
    if (priority >= 8 && component.visualIntensity >= 4) {
      score += 15;
      reasoning.push("High impact component for high priority content");
    } else if (priority >= 6 && component.visualIntensity >= 3) {
      score += 10;
      reasoning.push("Good intensity match");
    } else if (priority < 5 && component.visualIntensity <= 2) {
      score += 10;
      reasoning.push("Low intensity component for background content");
    }

    // Visual intensity preference
    if (component.visualIntensity === visualIntensity) {
      score += 5;
      reasoning.push("Matches desired visual intensity");
    }

    return {
      componentId,
      score,
      reasoning: reasoning.join(", ")
    };
  });

  // Sort by score descending, then by lower performance cost when scores are equal
  scored.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    // Tiebreaker: prefer lower performance cost
    const componentA = VISUAL_COMPONENT_REGISTRY[a.componentId];
    const componentB = VISUAL_COMPONENT_REGISTRY[b.componentId];
    return (componentA?.performanceCost || 0) - (componentB?.performanceCost || 0);
  });

  // Get top recommendation and alternatives
  const top = scored[0];
  const alternatives = scored.slice(1, 4).map(s => s.componentId);

  return {
    componentId: top.componentId,
    confidence: Math.max(0, Math.min(100, top.score)),
    reasoning: top.reasoning,
    alternatives
  };
}

/**
 * Gets the best choreography profile for a component
 */
export function getChoreographyProfile(
  componentId: string,
  priority: number
): {
  entrance: string;
  active: string;
  exit: string;
  emphasisTiming: number[];
} {
  const component = VISUAL_COMPONENT_REGISTRY[componentId];
  
  const highPriority = priority >= 8;
  const mediumPriority = priority >= 5 && priority < 8;

  // Default choreography profiles
  if (highPriority) {
    return {
      entrance: "scale_with_overshoot",
      active: "subtle_pulse",
      exit: "scale_out",
      emphasisTiming: [30, 90]
    };
  }

  if (mediumPriority) {
    return {
      entrance: "fade_slide_up",
      active: "static",
      exit: "fade",
      emphasisTiming: [60]
    };
  }

  return {
    entrance: "fade",
    active: "static",
    exit: "fade",
    emphasisTiming: []
  };
}

/**
 * Gets recommended render directives
 */
export function getRenderDirectives(
  componentId: string,
  zIndex: number = 1
) {
  const component = VISUAL_COMPONENT_REGISTRY[componentId];
  
  return {
    zIndex,
    safeMargins: component?.typographyCompatibility !== "none",
    motionBlur: component?.visualIntensity >= 3,
    springProfile: "gentle_spring" as const,
    easing: "easeOutCubic",
    staggerOffset: 60,
    reducedMotionFallback: true,
    performanceRisk: component?.performanceCost || 1
  };
}
