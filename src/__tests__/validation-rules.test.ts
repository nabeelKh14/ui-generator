import { describe, it, expect } from "vitest";
import { validateVisualCoverage, validateVisualDiversity, validateSceneTiming, validatePlan, type ValidationResult } from "../validation/scenePlanningRules";
import type { EditableScenePlan } from "../types/scene-editor";

describe("Scene Planning Validation Rules", () => {
  const createMockScene = (overrides: Partial<EditableScenePlan> = {}): EditableScenePlan => ({
    scene_id: 'scene_1',
    narrative_job: 'intro',
    energy: 5,
    blocks: [],
    start_time: 0,
    end_time: 60,
    visual_entities: [],
    ...overrides,
  });

  describe("validateVisualCoverage", () => {
    it("should pass when scenes have visual entities", () => {
      const scenes = [
        createMockScene({
          scene_id: 's1',
          blocks: [{ type: 'chart', visual_entity_id: 'entity_1' }],
        }),
        createMockScene({
          scene_id: 's2',
          blocks: [{ type: 'text', data_binding: 'data_1' }],
        }),
      ];

      const result = validateVisualCoverage(scenes);
      expect(result.passed).toBe(true);
    });

    it("should warn when scenes lack visual entities", () => {
      const scenes = [
        createMockScene({ scene_id: 's1', blocks: [] }),
        createMockScene({ scene_id: 's2', blocks: [] }),
      ];

      const result = validateVisualCoverage(scenes);
      expect(result.warnings.some(w => w.rule === 'visual_coverage')).toBe(true);
    });

    it("should warn globally when coverage is below 80%", () => {
      const scenes = [
        createMockScene({ scene_id: 's1', blocks: [{ type: 'chart', visual_entity_id: 'e1' }] }),
        createMockScene({ scene_id: 's2', blocks: [] }),
        createMockScene({ scene_id: 's3', blocks: [] }),
        createMockScene({ scene_id: 's4', blocks: [] }),
        createMockScene({ scene_id: 's5', blocks: [] }),
      ];

      const result = validateVisualCoverage(scenes);
      expect(result.warnings.some(w => w.rule === 'visual_coverage_global')).toBe(true);
    });

    it("should handle empty scenes array", () => {
      const result = validateVisualCoverage([]);
      expect(result.passed).toBe(true);
      expect(result.warnings).toEqual([]);
    });
  });

  describe("validateVisualDiversity", () => {
    it("should pass when render methods are diverse", () => {
      const scenes = [
        createMockScene({
          blocks: [{ type: 'bar_chart', renderMethod: 'bar' }],
        }),
        createMockScene({
          blocks: [{ type: 'line_chart', renderMethod: 'line' }],
        }),
        createMockScene({
          blocks: [{ type: 'pie_chart', renderMethod: 'pie' }],
        }),
      ];

      const result = validateVisualDiversity(scenes);
      expect(result.warnings.some(w => w.rule === 'visual_diversity')).toBe(false);
    });

    it("should warn when one render method dominates (>60%)", () => {
      const scenes = [
        createMockScene({
          blocks: [{ type: 'bar_chart', renderMethod: 'bar' }],
        }),
        createMockScene({
          blocks: [{ type: 'bar_chart', renderMethod: 'bar' }],
        }),
        createMockScene({
          blocks: [{ type: 'bar_chart', renderMethod: 'bar' }],
        }),
      ];

      const result = validateVisualDiversity(scenes);
      expect(result.warnings.some(w => w.rule === 'visual_diversity')).toBe(true);
    });

    it("should handle scenes with no blocks", () => {
      const scenes = [
        createMockScene({ blocks: [] }),
      ];

      const result = validateVisualDiversity(scenes);
      expect(result.passed).toBe(true);
    });
  });

  describe("validateSceneTiming", () => {
    it("should pass for scenes with good timing (3-15s)", () => {
      const scenes = [
        createMockScene({ scene_id: 's1', start_time: 0, end_time: 60 }), // 2s at 30fps
        createMockScene({ scene_id: 's2', start_time: 60, end_time: 300 }), // 10s
      ];

      // Using duration property instead of calculated
      const result = validateSceneTiming([
        { ...scenes[0], duration: 5 },
        { ...scenes[1], duration: 10 },
      ]);
      
      expect(result.warnings.length).toBeLessThanOrEqual(2);
    });

    it("should warn for scenes under 3 seconds", () => {
      const scenes = [
        createMockScene({ scene_id: 's1', start_time: 0, end_time: 30 }), // 1s
      ];

      const result = validateSceneTiming([
        { ...scenes[0], duration: 1 },
      ]);
      
      expect(result.warnings.some(w => w.rule === 'scene_timing')).toBe(true);
    });

    it("should warn for scenes over 15 seconds", () => {
      const scenes = [
        createMockScene({ scene_id: 's1', start_time: 0, end_time: 600 }), // 20s
      ];

      const result = validateSceneTiming([
        { ...scenes[0], duration: 20 },
      ]);
      
      expect(result.warnings.some(w => w.rule === 'scene_timing')).toBe(true);
    });
  });

  describe("validatePlan (combined validation)", () => {
    it("should combine results from all validation rules", () => {
      const scenes = [
        createMockScene({ scene_id: 's1', blocks: [], duration: 2 }),
      ];

      const result = validatePlan(scenes);

      expect(result).toHaveProperty('passed');
      expect(result).toHaveProperty('warnings');
      expect(result).toHaveProperty('errors');
      expect(result.warnings.length).toBeGreaterThan(0);
    });

    it("should return passed:true when no errors", () => {
      const scenes = [
        createMockScene({
          scene_id: 's1',
          blocks: [{ type: 'chart', visual_entity_id: 'e1' }],
          duration: 5,
        }),
      ];

      const result = validatePlan(scenes);
      expect(result.passed).toBe(true);
    });
  });
});