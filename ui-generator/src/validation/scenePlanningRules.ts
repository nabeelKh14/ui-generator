import { CinematicInfographicSpec } from "../schemas/cinematicInfographicSchema";

export function validateCinematicSpec(spec: CinematicInfographicSpec): string[] {
  const errors: string[] = [];

  // 1. Hook check
  if (!spec.story_structure.hook || spec.story_structure.hook.length < 10) {
    errors.push("Missing or weak hook in story structure.");
  }

  // 2. Component repetition check
  let lastSceneComponentTypes: string[] = [];
  let repetitiveScenesCount = 0;

  spec.scenes.forEach((scene, index) => {
    const currentSceneComponentTypes = scene.blocks.map(b => b.type);
    
    // Check for adjacent identical scenes
    if (index > 0 && 
        lastSceneComponentTypes.length === currentSceneComponentTypes.length &&
        lastSceneComponentTypes.every((val, i) => val === currentSceneComponentTypes[i])) {
      repetitiveScenesCount++;
    }

    // Check for excessive text
    if (scene.blocks.length > 2 && scene.blocks.every(b => b.type === "kinetic_headline" || b.type === "typewriter_segment")) {
      errors.push(`Scene ${scene.scene_id} is too text-heavy. Need more visual variety.`);
    }

    lastSceneComponentTypes = currentSceneComponentTypes;
  });

  if (repetitiveScenesCount > 0) {
    errors.push("No two adjacent scenes should feel compositionally identical. Use different components.");
  }

  // 3. Data Visualization check
  const hasDataContent = spec.scenes.some(s => s.data_requirements && s.data_requirements.length > 5);
  const hasChartComponent = spec.scenes.some(s => s.blocks.some(b => b.type === "chart" || b.type === "metric_card"));
  
  if (hasDataContent && !hasChartComponent) {
    errors.push("Data-heavy content detected but no chart/metric components used.");
  }

  // 4. Quality Gates
  if (!spec.quality_gates.boredom_check) {
    errors.push("Boredom check failed: Pacing or visual variety is lacking.");
  }
  if (!spec.quality_gates.generic_visual_check) {
    errors.push("Generic visual check failed: Output feels templated or lacks premium polish. Ban generic AI-video output.");
  }
  if (!spec.quality_gates.premium_polish_check) {
      errors.push("Premium polish check failed: Must look expensive, deliberate, and authored.");
  }

  // 5. Motion directions check
  const missingMotion = spec.scenes.some(s => !s.transition_in || !s.transition_out || !s.motion_language);
  if (missingMotion) {
    errors.push("Missing transition or motion language directives in one or more scenes.");
  }

  // 6. 3D purpose check
  const has3D = spec.scenes.some(s => s.blocks.some(b => b.type === "hero_3d_object"));
  if (has3D) {
      const purposeClear = spec.scenes.some(s => s.blocks.some(b => b.type === "hero_3d_object" && b.intent.reasoning.length > 10));
      if(!purposeClear) {
          errors.push("3D used without clear purpose. 3D must be narratively justified.");
      }
  }

  return errors;
}
