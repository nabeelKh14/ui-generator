import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import path from "path";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { script, voiceId } = await req.json();

    if (!script) {
      return NextResponse.json(
        { error: "Script is required" },
        { status: 400 },
      );
    }

    if (!process.env.ELEVENLABS_API_KEY || !process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "API keys are missing in .env" },
        { status: 500 },
      );
    }

    const publicDir = path.join(process.cwd(), "public");
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }

    // Strip visual/audio cues so ElevenLabs doesn't read them out loud.
    // Handles multi-line cues, markdown bolding around cues, and bullet points.
    const spokenScript = script
      .replace(/\*\*\s*[\(\[].*?[\)\]]\s*\*\*/gs, "") // Removes **(CUE)**
      .replace(/[\(\[].*?[\)\]]/gs, "") // Removes (CUE) or [CUE]
      .replace(/^\s*[-*]\s+.+$/gm, "") // Removes bullet points
      .trim();

    const audioFileName = `audio-${Date.now()}.mp3`;
    const transcriptFileName = `transcript-${Date.now()}.json`;
    const audioPath = path.join(publicDir, audioFileName);
    const transcriptPath = path.join(publicDir, transcriptFileName);

    console.log("Generating audio with ElevenLabs...");

    const targetVoiceId = voiceId || "21m00Tcm4TlvDq8ikWAM"; // Default to Rachel if not provided
    const elevenLabsUrl = `https://api.elevenlabs.io/v1/text-to-speech/${targetVoiceId}`;

    const ttsResponse = await fetch(elevenLabsUrl, {
      method: "POST",
      headers: {
        Accept: "audio/mpeg",
        "xi-api-key": process.env.ELEVENLABS_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: spokenScript,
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
    const result = await ai.models.generateContent({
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
              text: `Listen to this audio and provide a JSON array with EXACTLY ONE WORD PER OBJECT.
The original script is below:
---
${script}
---

STRICT REQUIREMENTS:
1. Each item in the JSON array MUST contain exactly ONE word in the "text" field
2. Words must be separated by timing - you determine when each word starts and ends
3. NO PHRASES - each "text" value is a single word only
4. For cues like [PAUSE], [FAST], (MUSIC), put the entire cue as one item

CORRECT example:
[
  {"type": "word", "text": "The", "start": 0.0, "end": 0.25},
  {"type": "word", "text": "future", "start": 0.25, "end": 0.65},
  {"type": "word", "text": "of", "start": 0.65, "end": 0.85},
  {"type": "word", "text": "AI", "start": 0.85, "end": 1.15}
]

INCORRECT (DO NOT DO THIS):
[
  {"type": "word", "text": "The future of AI", "start": 0.0, "end": 1.15}
]

Return raw JSON array only, no markdown.`,
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
      },
    });

    let transcriptText = result.text;
    if (transcriptText) {
      // Remove any markdown block if it happened to be returned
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
  } catch (error: any) {
    console.error("Error generating asset:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
