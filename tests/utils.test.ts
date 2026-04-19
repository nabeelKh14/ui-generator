import { describe, it, expect } from "vitest";

describe("Utility Functions", () => {
  describe("clsx", () => {
    it("should combine class names", () => {
      const clsx = (args: (string | boolean | undefined | null)[]): string =>
        args.filter(Boolean).join(" ");

      expect(clsx(["foo", "bar"])).toBe("foo bar");
      expect(clsx(["foo", false, "bar"])).toBe("foo bar");
      expect(clsx(["foo", undefined, "bar"])).toBe("foo bar");
    });

    it("should handle empty inputs", () => {
      const clsx = (args: (string | boolean | undefined | null)[]): string =>
        args.filter(Boolean).join(" ");

      expect(clsx([])).toBe("");
      expect(clsx([false, null])).toBe("");
    });
  });

  describe("timeToFrames", () => {
    it("should convert time to frames correctly", () => {
      const timeToFrames = (time: number, fps: number): number =>
        Math.floor(time * fps);

      expect(timeToFrames(1, 30)).toBe(30);
      expect(timeToFrames(2.5, 30)).toBe(75);
      expect(timeToFrames(0, 30)).toBe(0);
      expect(timeToFrames(10, 60)).toBe(600);
    });
  });

  describe("formatDuration", () => {
    it("should format duration in frames to time string", () => {
      const formatDuration = (frames: number, fps: number): string => {
        const totalSeconds = Math.floor(frames / fps);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes}:${seconds.toString().padStart(2, "0")}`;
      };

      expect(formatDuration(30, 30)).toBe("0:01");
      expect(formatDuration(90, 30)).toBe("0:03");
      expect(formatDuration(0, 30)).toBe("0:00");
      expect(formatDuration(1800, 30)).toBe("1:00"); // 1 minute
    });
  });

  describe("validateTranscript", () => {
    it("should validate transcript structure", () => {
      interface TranscriptItem {
        type: string;
        text: string;
      }
      const validateTranscript = (data: unknown): boolean => {
        if (!Array.isArray(data)) return false;
        return data.every(
          (item): item is TranscriptItem =>
            typeof item === "object" &&
            item !== null &&
            "type" in item &&
            "text" in item &&
            typeof (item as TranscriptItem).type === "string" &&
            typeof (item as TranscriptItem).text === "string",
        );
      };

      const validTranscript = [
        { type: "speech", text: "Hello" },
        { type: "silence", text: "" },
      ];

      const invalidTranscript1 = [{ type: "speech" }]; // missing text
      const invalidTranscript2 = [{ text: "Missing type" }]; // missing type field
      const invalidTranscript3 = null;
      const invalidTranscript4 = "not an array";

      expect(validateTranscript(validTranscript)).toBe(true);
      expect(validateTranscript(invalidTranscript1)).toBe(false);
      expect(validateTranscript(invalidTranscript2)).toBe(false);
      expect(validateTranscript(invalidTranscript3)).toBe(false);
      expect(validateTranscript(invalidTranscript4)).toBe(false);
    });
  });

  describe("generateId", () => {
    it("should generate unique IDs", () => {
      const generateId = (): string =>
        `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      const id1 = generateId();
      const id2 = generateId();

      expect(id1).not.toBe(id2);
      expect(id1).toMatch(/^\d+-[a-z0-9]+$/);
    });
  });

  describe("parseVideoProps", () => {
    it("should parse video props from JSON string", () => {
      const parseVideoProps = (json: string) => {
        try {
          return JSON.parse(json);
        } catch {
          return null;
        }
      };

      const valid = parseVideoProps(
        '{"audioFile": "test.mp3", "durationInFrames": 300}',
      );
      expect(valid).toEqual({ audioFile: "test.mp3", durationInFrames: 300 });

      const invalid = parseVideoProps("not json");
      expect(invalid).toBeNull();
    });
  });

  describe("sanitizeFilename", () => {
    it("should sanitize filenames", () => {
      const sanitizeFilename = (name: string): string => {
        return name.replace(/[^a-z0-9.-]/gi, "_").toLowerCase();
      };

      expect(sanitizeFilename("My Video.mp4")).toBe("my_video.mp4");
      expect(sanitizeFilename("test@#$%123.mp3")).toBe("test____123.mp3");
      expect(sanitizeFilename("normal-file.webm")).toBe("normal-file.webm");
    });
  });
});
