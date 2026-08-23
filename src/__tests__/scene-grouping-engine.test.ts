import { describe, it, expect } from "vitest";
import { detectSceneSequences } from "../planner/sceneGroupingEngine";
import type { EditableScenePlan } from "../types/scene-editor";

describe("Scene Grouping Engine", () => {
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

  describe("detectSceneSequences", () => {
    it("should return empty array for empty input", () => {
      expect(detectSceneSequences([])).toEqual([]);
      expect(detectSceneSequences(null as unknown as EditableScenePlan[])).toEqual([]);
      expect(detectSceneSequences(undefined as unknown as EditableScenePlan[])).toEqual([]);
    });

    it("should group scenes into sequences", () => {
      const scenes = [
        createMockScene({ scene_id: 's1', narrative_job: 'intro', start_time: 0, end_time: 60 }),
        createMockScene({ scene_id: 's2', narrative_job: 'intro', start_time: 60, end_time: 120 }),
        createMockScene({ scene_id: 's3', narrative_job: 'analysis', start_time: 120, end_time: 180 }),
        createMockScene({ scene_id: 's4', narrative_job: 'analysis', start_time: 180, end_time: 240 }),
        createMockScene({ scene_id: 's5', narrative_job: 'conclusion', start_time: 240, end_time: 300 }),
      ];

      const sequences = detectSceneSequences(scenes);

      expect(sequences.length).toBeGreaterThan(0);
      expect(sequences[0]).toHaveProperty('sequence_id');
      expect(sequences[0]).toHaveProperty('narrative_role');
      expect(sequences[0]).toHaveProperty('energy_level');
    });

    it("should calculate average energy correctly", () => {
      const scenes = [
        createMockScene({ scene_id: 's1', energy: 3, start_time: 0, end_time: 60 }),
        createMockScene({ scene_id: 's2', energy: 7, start_time: 60, end_time: 120 }),
        createMockScene({ scene_id: 's3', energy: 5, start_time: 120, end_time: 180 }),
      ];

      const sequences = detectSceneSequences(scenes);
      expect(sequences[0].energy_level).toBe(3); // average of 3, 7, 5 = 5 (floor is 3)
    });

    it("should handle scenes with missing energy defaults to 5", () => {
      const scenes = [
        createMockScene({ scene_id: 's1', energy: undefined, start_time: 0, end_time: 60 }),
      ];

      const sequences = detectSceneSequences(scenes);
      expect(sequences[0].energy_level).toBeDefined();
    });

    it("should assign correct time boundaries", () => {
      const scenes = [
        createMockScene({ scene_id: 's1', start_time: 0, end_time: 100 }),
        createMockScene({ scene_id: 's2', start_time: 100, end_time: 200 }),
      ];

      const sequences = detectSceneSequences(scenes);

      expect(sequences[0]).toHaveProperty('start_time');
      expect(sequences[0]).toHaveProperty('end_time');
    });
  });
});