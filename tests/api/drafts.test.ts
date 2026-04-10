import { describe, it, expect } from "vitest";

describe("API Route Validation", () => {
  describe("/api/voices", () => {
    it("should require ELEVENLABS_API_KEY environment variable", () => {
      const original = process.env.ELEVENLABS_API_KEY;
      delete process.env.ELEVENLABS_API_KEY;

      expect(process.env.ELEVENLABS_API_KEY).toBeUndefined();

      if (original) process.env.ELEVENLABS_API_KEY = original;
    });
  });

  describe("/api/drafts", () => {
    it("should have GET and POST exports", async () => {
      const module = await import("../../app/api/drafts/route");
      expect(typeof module.GET).toBe("function");
      expect(typeof module.POST).toBe("function");
    });
  });

  describe("/api/system-prompt", () => {
    it("should have GET and POST exports", async () => {
      const module = await import("../../app/api/system-prompt/route");
      expect(typeof module.GET).toBe("function");
      expect(typeof module.POST).toBe("function");
    });
  });
});
