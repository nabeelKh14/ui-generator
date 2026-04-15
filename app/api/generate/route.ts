import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import path from "path";
import { stripVisualMarkers } from "../../../src/utils/visualMarkers";

const MAX_CONSECUTIVE_FAILURES = 5;
let consecutiveFailures = 0;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ms);

  return promise
    .finally(() => clearTimeout(timeout))
    .catch((error: unknown) => {
      const err = error as { name?: string; cause?: { code?: string } };
      if (err.name === "AbortError" || err.cause?.code === "UND_ERR_HEADERS_TIMEOUT") {
        throw new Error(`Request timed out after ${ms}ms`);
      }
      throw error;
    });
}

async function withRetry<T>(
  fn: () => Promise<T>,
  options: { retries: number; baseDelay: number }
): Promise<T> {
  let lastError: Error;

  for (let attempt = 0; attempt <= options.retries; attempt++) {
    try {
      const result = await fn();
      consecutiveFailures = 0;
      return result;
    } catch (error: unknown) {
      lastError = error as Error;

      const err = error as { message?: string; cause?: { code?: string } };
      const isRetryable =
        err.message?.includes("timeout") ||
        err.cause?.code === "UND_ERR_HEADERS_TIMEOUT" ||
        err.message?.includes("network") ||
        err.message?.includes("ENOTFOUND") ||
        err.message?.includes("ECONNRESET");

      if (!isRetryable || attempt >= options.retries) {
        consecutiveFailures++;
        throw error;
      }

      const delay = options.baseDelay * Math.pow(2, attempt);
      console.log(`Gemini retry ${attempt + 1}/${options.retries} after ${delay}ms: ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  consecutiveFailures++;
  throw lastError!;
}

function scriptToSSML(script: string): string {
  let ssml = script
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  ssml = ssml
    .replace(/\[PAUSE\]/g, '<break time="1s"/>')
    .replace(/\[BEAT\]/g, '<break time="0.5s"/>')
    .replace(/\[EMPHASIS\]\s*(.+?)(?:\[\/EMPHASIS\]|$)/g, '<emphasis level="strong">$1</emphasis>')
    .replace(/\[SLOW\]\s*(.+?)(?:\[\/SLOW\]|$)/g, '<prosody rate="slow">$1</prosody>')
    .replace(/\[FAST\]\s*(.+?)(?:\[\/FAST\]|$)/g, '<prosody rate="fast">$1</prosody>');

  return `<speak>${ssml}</speak>`;
}

function getTranscriptPrompt(originalScript: string): string {
  return `Listen to this audio and provide a JSON array with EXACTLY ONE WORD PER OBJECT.
The original script is below:
---
${originalScript}
---

STRICT REQUIREMENTS:
1. Each item in the JSON array MUST contain exactly ONE word in the "text" field
2. Words must be separated by timing - you determine when each word starts and ends
3. NO PHRASES - each "text" value is a single word only

CORRECT example:
[
  {"text": "Bitcoin", "start": 0.0, "end": 0.35},
  {"text": "just", "start": 1.35, "end": 1.55}
]

INCORRECT (DO NOT DO THIS):
[
  {"text": "Bitcoin just", "start": 0.0, "end": 1.55}
]

Return raw JSON array only, no markdown.`;
}

const MAX_SCRIPT_LENGTH = 50000;

export async function POST(req: Request) {
  try {
    const { script, voiceId, generateSSML = true } = await req.json();

    if (!script) {
      return NextResponse.json(
        { error: "Script is required" },
        { status: 400 },
      );
    }

    if (typeof script !== "string") {
      return NextResponse.json(
        { error: "Script must be a string" },
        { status: 400 },
      );
    }

    if (script.length > MAX_SCRIPT_LENGTH) {
      return NextResponse.json(
        { error: `Script exceeds maximum length of ${MAX_SCRIPT_LENGTH} characters` },
        { status: 400 },
      );
    }

    if (!process.env.ELEVENLABS_API_KEY || !process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "API keys are missing in .env" },
        { status: 500 },
      );
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const publicDir = path.join(process.cwd(), "public");
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }

    const plainScript = stripVisualMarkers(script);
    const ssmlScript = generateSSML ? scriptToSSML(script) : null;

    const firstFiveWords = plainScript
      .split(/\s+/)
      .slice(0, 5)
      .join("_")
      .replace(/[^a-zA-Z0-9_]/g, "")
      .toLowerCase()
      .slice(0, 30) || "audio";
    const timestamp = Date.now().toString().slice(-8);
    const audioFileName = `${firstFiveWords}-${timestamp}.mp3`;
    const audioSSMLFileName = `${firstFiveWords}-ssml-${timestamp}.mp3`;
    const transcriptFileName = `${firstFiveWords}-${timestamp}.json`;
    const audioPath = path.join(publicDir, audioFileName);
    const audioSSMLPath = path.join(publicDir, audioSSMLFileName);
    const transcriptPath = path.join(publicDir, transcriptFileName);

    console.log("Generating audio with ElevenLabs...");

    const targetVoiceId = voiceId || "21m00Tcm4TlvDq8ikWAM";
    const elevenLabsUrl = `https://api.elevenlabs.io/v1/text-to-speech/${targetVoiceId}`;

    const headers = {
      Accept: "audio/mpeg",
      "xi-api-key": process.env.ELEVENLABS_API_KEY,
      "Content-Type": "application/json",
    };

    if (generateSSML && ssmlScript) {
      const [ssmlResponse] = await Promise.all([
        fetch(elevenLabsUrl, {
          method: "POST",
          headers,
          body: JSON.stringify({
            text: ssmlScript,
            model_id: "eleven_multilingual_v2",
            voice_settings: {
              stability: 0.5,
              similarity_boost: 0.5,
            },
          }),
        }),
      ]);

      if (!ssmlResponse.ok) {
        const errorText = await ssmlResponse.text();
        throw new Error(
          `ElevenLabs API Error: ${ssmlResponse.status} ${errorText}`,
        );
      }

      const ssmlBuffer = Buffer.from(await ssmlResponse.arrayBuffer());
      fs.writeFileSync(audioSSMLPath, ssmlBuffer);
      console.log("SSML Audio saved to", audioSSMLPath);

      const plainResponse = await fetch(elevenLabsUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
          text: plainScript,
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.5,
          },
        }),
      });

      if (!plainResponse.ok) {
        const errorText = await plainResponse.text();
        throw new Error(
          `ElevenLabs API Error: ${plainResponse.status} ${errorText}`,
        );
      }

      const plainBuffer = Buffer.from(await plainResponse.arrayBuffer());
      fs.writeFileSync(audioPath, plainBuffer);
      console.log("Plain Audio saved to", audioPath);

      console.log("Getting transcript from Gemini...");

      if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
        return NextResponse.json(
          { error: "Gemini API temporarily unavailable due to consecutive failures", code: "CIRCUIT_OPEN" },
          { status: 503 }
        );
      }

      const getTranscript = () => ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  data: plainBuffer.toString("base64"),
                  mimeType: "audio/mp3",
                },
              },
              {
                text: getTranscriptPrompt(script),
              },
            ],
          },
        ],
        config: {
          responseMimeType: "application/json",
        },
      });

      const result = await withRetry(
        () => withTimeout(getTranscript(), 120000),
        { retries: 3, baseDelay: 1000 }
      );

      let transcriptText = result.text;
      if (transcriptText) {
        transcriptText = transcriptText
          .replace(/^```json\n/, "")
          .replace(/\n```$/, "");

        try {
          const transcriptJson = JSON.parse(transcriptText);
          fs.writeFileSync(
            transcriptPath,
            JSON.stringify(transcriptJson, null, 2),
          );
          console.log("Transcript saved to", transcriptPath);

          return NextResponse.json({
            success: true,
            audioFile: audioFileName,
            audioSSMLFile: audioSSMLFileName,
            transcriptFile: transcriptFileName,
            transcript: transcriptJson,
          });
        } catch (e) {
          console.error("Failed to parse Gemini JSON response:", transcriptText);
          return NextResponse.json(
            { error: "Failed to parse transcript", rawResponse: transcriptText },
            { status: 500 },
          );
        }
      } else {
        return NextResponse.json(
          { error: "No transcript returned by Gemini" },
          { status: 500 },
        );
      }
    } else {
      const ttsResponse = await fetch(elevenLabsUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
          text: plainScript,
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.5,
          },
        }),
      });

      if (!ttsResponse.ok) {
        const errorText = await ttsResponse.text();
        throw new Error(
          `ElevenLabs API Error: ${ttsResponse.status} ${errorText}`,
        );
      }

      const arrayBuffer = await ttsResponse.arrayBuffer();
      const audioBuffer = Buffer.from(arrayBuffer);

      fs.writeFileSync(audioPath, audioBuffer);
      console.log("Audio saved to", audioPath);

      console.log("Getting transcript from Gemini...");

      if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
        return NextResponse.json(
          { error: "Gemini API temporarily unavailable due to consecutive failures", code: "CIRCUIT_OPEN" },
          { status: 503 }
        );
      }

      const getTranscript = () => ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  data: audioBuffer.toString("base64"),
                  mimeType: "audio/mp3",
                },
              },
              {
                text: getTranscriptPrompt(script),
              },
            ],
          },
        ],
        config: {
          responseMimeType: "application/json",
        },
      });

      const result = await withRetry(
        () => withTimeout(getTranscript(), 120000),
        { retries: 3, baseDelay: 1000 }
      );

      let transcriptText = result.text;
      if (transcriptText) {
        transcriptText = transcriptText
          .replace(/^```json\n/, "")
          .replace(/\n```$/, "");

        try {
          const transcriptJson = JSON.parse(transcriptText);
          fs.writeFileSync(
            transcriptPath,
            JSON.stringify(transcriptJson, null, 2),
          );
          console.log("Transcript saved to", transcriptPath);

          return NextResponse.json({
            success: true,
            audioFile: audioFileName,
            transcriptFile: transcriptFileName,
            transcript: transcriptJson,
          });
        } catch {
          console.error("Failed to parse Gemini JSON response:", transcriptText);
          return NextResponse.json(
            { error: "Failed to parse transcript", rawResponse: transcriptText },
            { status: 500 },
          );
        }
      } else {
        return NextResponse.json(
          { error: "No transcript returned by Gemini" },
          { status: 500 },
        );
      }
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    const err = error as { cause?: { code?: string } };
    const isRetryable =
      message.includes("timeout") ||
      err.cause?.code === "UND_ERR_HEADERS_TIMEOUT" ||
      message.includes("network") ||
      message.includes("ENOTFOUND") ||
      message.includes("ECONNRESET");

    const errorCode = isRetryable ? "GEMINI_RETRYABLE_ERROR" : "API_ERROR";

    console.error("Error generating asset:", error);
    return NextResponse.json({ error: message, code: errorCode }, { status: 500 });
  }
}
