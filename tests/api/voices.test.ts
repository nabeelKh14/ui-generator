import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const mockFetch = vi.fn();
globalThis.fetch = mockFetch;

describe("/api/voices", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET", () => {
    it("should return 500 when API key is missing", async () => {
      delete process.env.ELEVENLABS_API_KEY;

      const { GET } = await import("../../app/api/voices/route");
      const { NextRequest } = await import("next/server");
      const request = new NextRequest("http://localhost:3000/api/voices");
      const response = await GET(request);

      expect(response.status).toBe(500);
      const data = await response.json();
      expect(data.error).toContain("missing");
    });

    it("should return voices when API key is set", async () => {
      process.env.ELEVENLABS_API_KEY = "test-key";

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          voices: [{ voice_id: "voice-1", name: "Test Voice" }],
        }),
      });

      const { GET } = await import("../../app/api/voices/route");
      const { NextRequest } = await import("next/server");
      const request = new NextRequest("http://localhost:3000/api/voices");
      const response = await GET(request);

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.voices).toHaveLength(1);
      expect(data.voices[0].voice_id).toBe("voice-1");
    });

    it("should handle API errors", async () => {
      process.env.ELEVENLABS_API_KEY = "test-key";

      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: "Unauthorized",
      });

      const { GET } = await import("../../app/api/voices/route");
      const { NextRequest } = await import("next/server");
      const request = new NextRequest("http://localhost:3000/api/voices");
      const response = await GET(request);

      expect(response.status).toBe(500);
    });
  });
});
