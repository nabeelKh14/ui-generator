import { describe, it, expect } from "vitest";

describe("API Route Exports", () => {
  describe("/api/voices", () => {
    it("should export GET function", async () => {
      const module = await import("../../app/api/voices/route");
      expect(typeof module.GET).toBe("function");
    });
  });

  describe("/api/drafts", () => {
    it("should export GET and POST functions", async () => {
      const module = await import("../../app/api/drafts/route");
      expect(typeof module.GET).toBe("function");
      expect(typeof module.POST).toBe("function");
    });
  });

  describe("/api/system-prompt", () => {
    it("should export GET and POST functions", async () => {
      const module = await import("../../app/api/system-prompt/route");
      expect(typeof module.GET).toBe("function");
      expect(typeof module.POST).toBe("function");
    });
  });
});
