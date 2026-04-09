import { CinematicInfographicProductionSpec, CinematicInfographicProductionSpecSchema } from "../schemas/CinematicInfographicSpec";
import { validateProductionSpec, ValidationResult } from "../planner/scenePlanningRules";

/**
 * Validates a production spec against both schema and quality rules
 */
export function validateSpec(spec: unknown): {
  valid: boolean;
  schemaValid: boolean;
  qualityValid: boolean;
  schemaErrors: string[];
  qualityResult: ValidationResult;
} {
  // First validate against Zod schema
  const schemaResult = CinematicInfographicProductionSpecSchema.safeParse(spec);
  
  const schemaValid = schemaResult.success;
  const schemaErrors = schemaValid 
    ? [] 
    : schemaResult.error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`);

  // If schema is invalid, can't run quality checks
  if (!schemaValid) {
    return {
      valid: false,
      schemaValid: false,
      qualityValid: false,
      schemaErrors,
      qualityResult: {
        valid: false,
        score: 0,
        warnings: [],
        errors: ["Schema validation failed, cannot run quality checks"]
      }
    };
  }

  // Run quality validation
  const qualityResult = validateProductionSpec(schemaResult.data);

  return {
    valid: schemaValid && qualityResult.valid,
    schemaValid,
    qualityValid: qualityResult.valid,
    schemaErrors,
    qualityResult
  };
}

/**
 * Pretty prints validation results to console
 */
export function printValidationResults(result: ReturnType<typeof validateSpec>): void {
  console.log("\n========================================");
  console.log("CINEMATIC INFOGRAPHIC SPEC VALIDATION");
  console.log("========================================");
  
  console.log(`\nSchema Validation: ${result.schemaValid ? "✅ PASSED" : "❌ FAILED"}`);
  
  if (result.schemaErrors.length > 0) {
    console.log("\nSchema Errors:");
    result.schemaErrors.forEach(err => console.log(`  ❌ ${err}`));
  }

  console.log(`\nQuality Score: ${result.qualityResult.score}/100`);
  console.log(`Quality Validation: ${result.qualityValid ? "✅ PASSED" : "⚠️ WARNINGS"}`);

  if (result.qualityResult.warnings.length > 0) {
    console.log("\nWarnings:");
    result.qualityResult.warnings.forEach(warn => console.log(`  ⚠️ ${warn}`));
  }

  if (result.qualityResult.errors.length > 0) {
    console.log("\nErrors:");
    result.qualityResult.errors.forEach(err => console.log(`  ❌ ${err}`));
  }

  console.log("\n========================================");
  console.log(`Overall: ${result.valid ? "✅ READY TO RENDER" : "⚠️ NEEDS IMPROVEMENTS"}`);
  console.log("========================================\n");
}

/**
 * Automatically fixes common spec issues
 */
export function autoFixSpec(spec: CinematicInfographicProductionSpec): CinematicInfographicProductionSpec {
  const fixed = { ...spec };

  // Ensure duration consistency
  fixed.scenes = fixed.scenes.map((scene, index) => {
    const fixedScene = { ...scene };
    
    // Auto-calculate duration if mismatched
    fixedScene.duration = fixedScene.endTime - fixedScene.startTime;
    
    // Ensure transitions are set
    if (!fixedScene.transitionIn || fixedScene.transitionIn === "none") {
      fixedScene.transitionIn = index === 0 ? "fade" : "cross_dissolve";
    }
    
    if (!fixedScene.transitionOut || fixedScene.transitionOut === "none") {
      fixedScene.transitionOut = index === fixed.scenes.length - 1 ? "fade" : "cross_dissolve";
    }

    // Ensure blocks have valid timing
    fixedScene.componentStack = fixedScene.componentStack.map(block => {
      const fixedBlock = { ...block };
      
      // Auto-calculate block duration
      fixedBlock.duration = fixedBlock.endTime - fixedBlock.startTime;
      
      // Ensure choreography exists
      if (!fixedBlock.choreography) {
        fixedBlock.choreography = {
          entrance: "fade",
          active: "static",
          exit: "fade",
          emphasisTiming: []
        };
      }

      // Ensure render directives exist
      if (!fixedBlock.renderDirectives) {
        fixedBlock.renderDirectives = {
          zIndex: 1,
          safeMargins: true,
          motionBlur: false,
          springProfile: "gentle_spring",
          easing: "easeOutCubic",
          reducedMotionFallback: true,
          performanceRisk: 1
        };
      }

      return fixedBlock;
    });

    return fixedScene;
  });

  // Calculate total duration
  fixed.metadata.durationTarget = fixed.scenes.reduce((max, scene) => 
    Math.max(max, scene.endTime), 0);

  return fixed;
}
