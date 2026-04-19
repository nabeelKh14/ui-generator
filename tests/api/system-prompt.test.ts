import { describe, it, expect } from "vitest";

describe("API Route Exports", () => {
  describe("/api/voices", () => {
    it("should export GET function", async () => {
      const routeModule = await import("../../app/api/voices/route");
      expect(typeof routeModule.GET).toBe("function");
    });
  });

  describe("/api/drafts", () => {
    it("should export GET and POST functions", async () => {
      const routeModule = await import("../../app/api/drafts/route");
      expect(typeof routeModule.GET).toBe("function");
      expect(typeof routeModule.POST).toBe("function");
    });
  });

  describe("/api/system-prompt", () => {
    it("should export GET and POST functions", async () => {
      const routeModule = await import("../../app/api/system-prompt/route");
      expect(typeof routeModule.GET).toBe("function");
      expect(typeof routeModule.POST).toBe("function");
    });
  });
});
