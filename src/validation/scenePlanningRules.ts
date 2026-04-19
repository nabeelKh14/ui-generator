import type { EditableScenePlan } from '../types/scene-editor';

interface LayerBlock {
  visual_entity_id?: string;
  data_binding?: string;
  renderMethod?: string;
  type: string;
}

export interface ValidationResult {
  passed: boolean;
  warnings: ValidationWarning[];
  errors: ValidationError[];
}

export interface ValidationWarning {
  rule: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
  scene_id?: string;
  suggestion?: string;
}

export interface ValidationError {
  rule: string;
  message: string;
  scene_id?: string;
}

/**
 * Validates that scenes have adequate visual coverage.
 * Each scene should have at least one block with a visual_entity_id.
 */
export function validateVisualCoverage(scenes: EditableScenePlan[]): ValidationResult {
  const warnings: ValidationWarning[] = [];
  const errors: ValidationError[] = [];

  scenes.forEach((scene) => {
    const hasVisualBlock = scene.blocks?.some((block: LayerBlock) => 
      block.visual_entity_id || block.data_binding
    );
    
    if (!hasVisualBlock) {
      warnings.push({
        rule: 'visual_coverage',
        message: `Scene ${scene.scene_id} has no visual entity assigned`,
        severity: 'medium',
        scene_id: scene.scene_id,
        suggestion: 'Add a visual block (chart, stat, map, or typography) to this scene',
      });
    }
  });

  const uncoveredCount = warnings.filter(w => w.rule === 'visual_coverage').length;
  const coveragePercent = Math.round(((scenes.length - uncoveredCount) / scenes.length) * 100);

  if (coveragePercent < 80) {
    warnings.push({
      rule: 'visual_coverage_global',
      message: `Only ${coveragePercent}% of scenes have visual entities. Target is 80%+`,
      severity: 'high',
      suggestion: 'Review scenes without visuals and add synthesized entities',
    });
  }

  return {
    passed: errors.length === 0,
    warnings,
    errors,
  };
}

/**
 * Validates visual diversity — warns if > 60% of scenes use the same renderMethod.
 */
export function validateVisualDiversity(scenes: EditableScenePlan[]): ValidationResult {
  const warnings: ValidationWarning[] = [];
  const errors: ValidationError[] = [];

  const renderMethodCounts: Record<string, number> = {};
  
  scenes.forEach((scene) => {
    scene.blocks?.forEach((block: LayerBlock) => {
      const method = block.renderMethod || block.type;
      if (method) {
        renderMethodCounts[method] = (renderMethodCounts[method] || 0) + 1;
      }
    });
  });

  const totalBlocks = Object.values(renderMethodCounts).reduce((a, b) => a + b, 0);
  
  Object.entries(renderMethodCounts).forEach(([method, count]) => {
    const percent = totalBlocks > 0 ? (count / totalBlocks) * 100 : 0;
    if (percent > 60) {
      warnings.push({
        rule: 'visual_diversity',
        message: `${method} appears in ${Math.round(percent)}% of visual blocks (${count}/${totalBlocks}). This may feel repetitive.`,
        severity: 'medium',
        suggestion: `Consider varying with different renderMethod or reducing ${method} usage`,
      });
    }
  });

  return {
    passed: errors.length === 0,
    warnings,
    errors,
  };
}

/**
 * Validates scene timing — warns if scenes are too short (< 3s) or too long (> 15s).
 */
export function validateSceneTiming(scenes: EditableScenePlan[]): ValidationResult {
  const warnings: ValidationWarning[] = [];
  const errors: ValidationError[] = [];

  scenes.forEach((scene) => {
    const duration = scene.duration || (scene.end_time - scene.start_time);
    
    if (duration < 3) {
      warnings.push({
        rule: 'scene_timing',
        message: `Scene ${scene.scene_id} is very short (${duration.toFixed(1)}s). May feel rushed.`,
        severity: 'low',
        scene_id: scene.scene_id,
        suggestion: 'Consider merging with adjacent scene or adding more content',
      });
    }
    
    if (duration > 15) {
      warnings.push({
        rule: 'scene_timing',
        message: `Scene ${scene.scene_id} is long (${duration.toFixed(1)}s). May lose viewer attention.`,
        severity: 'medium',
        scene_id: scene.scene_id,
        suggestion: 'Consider splitting into multiple scenes for better pacing',
      });
    }
  });

  return {
    passed: errors.length === 0,
    warnings,
    errors,
  };
}

/**
 * Runs all validations and returns combined results.
 */
export function validatePlan(scenes: EditableScenePlan[]): ValidationResult {
  const allWarnings: ValidationWarning[] = [];
  const allErrors: ValidationError[] = [];

  const coverage = validateVisualCoverage(scenes);
  const diversity = validateVisualDiversity(scenes);
  const timing = validateSceneTiming(scenes);

  allWarnings.push(...coverage.warnings, ...diversity.warnings, ...timing.warnings);
  allErrors.push(...coverage.errors, ...diversity.errors, ...timing.errors);

  return {
    passed: allErrors.length === 0,
    warnings: allWarnings,
    errors: allErrors,
  };
}
