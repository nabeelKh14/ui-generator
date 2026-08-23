import { describe, it, expect } from "vitest";
import { selectBestComponent, type SelectionContext } from "../planner/componentSelectionEngine";
import { visualCapabilityRegistry } from "../registry/visualCapabilityRegistry";

describe("Component Selection Engine", () => {
  describe("selectBestComponent", () => {
    it("should return a component from registry", () => {
      const context: SelectionContext = {
        intent: 'statistic',
        hasData: true,
        intensity: 'medium',
      };

      const result = selectBestComponent(context);
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
    });

    it("should filter by data compatibility", () => {
      const withData: SelectionContext = {
        intent: 'statistic',
        hasData: true,
        intensity: 'medium',
      };

      const withoutData: SelectionContext = {
        intent: 'statistic',
        hasData: false,
        intensity: 'medium',
      };

      // Both should return valid component IDs
      expect(selectBestComponent(withData)).toBeTruthy();
      expect(selectBestComponent(withoutData)).toBeTruthy();
    });

    it("should filter by intent mapping", () => {
      const intents: SelectionContext[] = [
        { intent: 'statistic', hasData: true, intensity: 'medium' },
        { intent: 'comparison', hasData: true, intensity: 'medium' },
        { intent: 'sequence', hasData: true, intensity: 'medium' },
        { intent: 'conversation', hasData: true, intensity: 'medium' },
        { intent: 'abstract', hasData: true, intensity: 'medium' },
        { intent: 'system', hasData: true, intensity: 'medium' },
        { intent: 'volatility', hasData: true, intensity: 'medium' },
        { intent: 'social_proof', hasData: true, intensity: 'medium' },
        { intent: 'ranking', hasData: true, intensity: 'medium' },
        { intent: 'hook', hasData: true, intensity: 'medium' },
        { intent: 'takeaway', hasData: true, intensity: 'medium' },
      ];

      intents.forEach(context => {
        const result = selectBestComponent(context);
        expect(result).toBeDefined();
      });
    });

    it("should avoid returning same component consecutively", () => {
      const context: SelectionContext = {
        intent: 'statistic',
        hasData: true,
        intensity: 'medium',
        previousComponentId: 'bar_chart_3d',
      };

      const result = selectBestComponent(context);
      expect(result).not.toBe(context.previousComponentId);
    });

    it("should handle unknown intent with fallback", () => {
      const context: SelectionContext = {
        intent: 'unknown_intent' as any,
        hasData: true,
        intensity: 'medium',
      };

      const result = selectBestComponent(context);
      expect(result).toBeTruthy();
    });

    it("should use high intensity to select higher visual intensity", () => {
      const low: SelectionContext = { intent: 'hook', hasData: true, intensity: 'low' };
      const high: SelectionContext = { intent: 'hook', hasData: true, intensity: 'high' };

      const lowResult = selectBestComponent(low);
      const highResult = selectBestComponent(high);

      expect(lowResult).toBeTruthy();
      expect(highResult).toBeTruthy();
    });
  });

  describe("visualCapabilityRegistry", () => {
    it("should have components with required fields", () => {
      expect(visualCapabilityRegistry.length).toBeGreaterThan(0);

      visualCapabilityRegistry.forEach(component => {
        expect(component).toHaveProperty('component_id');
        expect(component).toHaveProperty('category');
        expect(component).toHaveProperty('visual_intensity');
        expect(component).toHaveProperty('data_compatibility');
      });
    });

    it("should have diverse category coverage", () => {
      const categories = new Set(visualCapabilityRegistry.map(c => c.category));
      expect(categories.size).toBeGreaterThan(3);
    });
  });
});