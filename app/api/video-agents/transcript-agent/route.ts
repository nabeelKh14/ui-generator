import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { script, audioFile } = await req.json();

    if (!script) {
      return NextResponse.json({ error: 'Script is required' }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'API key is missing' }, { status: 500 });
    }

    const publicDir = path.join(process.cwd(), 'public');
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }

    const audioPath = path.join(publicDir, audioFile);
    let audioBuffer: Buffer | null = null;

    if (audioFile && fs.existsSync(audioPath)) {
      audioBuffer = fs.readFileSync(audioPath);
    }

    const userPrompt = audioBuffer
      ? [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  data: audioBuffer.toString('base64'),
                  mimeType: 'audio/mpeg',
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

CORRECT example:
[
  {"text": "Bitcoin", "start": 0.0, "end": 0.35},
  {"text": "just", "start": 1.35, "end": 1.55}
]

INCORRECT (DO NOT DO THIS):
[
  {"text": "Bitcoin just", "start": 0.0, "end": 1.55}
]

Return raw JSON array only, no markdown.`,
              },
            ],
          },
        ]
      : [
          {
            role: 'user',
            parts: [
              {
                text: `Analyze this script and generate a JSON array with one word per object with estimated timing.
Script:
---
${script}
---

Generate timing estimates at ~2.5 words per second pace.
Each item in the JSON array MUST contain exactly ONE word in the "text" field.

Return JSON array in this format:
[
  {"text": "Bitcoin", "start": 0.0, "end": 0.4},
  {"text": "just", "start": 1.4, "end": 1.8}
]

Return raw JSON array only, no markdown.`,
              },
            ],
          },
        ];

    const result = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: userPrompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    let transcriptText = result.text;
    if (transcriptText) {
      transcriptText = transcriptText.replace(/^```json\n/, '').replace(/\n```$/, '');

      try {
        const transcriptJson = JSON.parse(transcriptText);
        const firstFiveWords = (script || "")
          .split(/\s+/)
          .slice(0, 5)
          .join("_")
          .replace(/[^a-zA-Z0-9_]/g, "")
          .toLowerCase()
          .slice(0, 30) || "transcript";
        const timestamp = Date.now().toString().slice(-8);
        const transcriptFileName = `${firstFiveWords}-${timestamp}.json`;
        const transcriptPath = path.join(publicDir, transcriptFileName);
        fs.writeFileSync(transcriptPath, JSON.stringify(transcriptJson, null, 2));

        interface TranscriptEntry {
          end?: number;
          [key: string]: unknown;
        }
        const markers = {
          totalWords: transcriptJson.length,
          totalDuration: transcriptJson.length > 0
            ? Math.max(...transcriptJson.map((t: TranscriptEntry) => t.end || 0))
            : 0,
        };

        return NextResponse.json({
          success: true,
          transcriptFile: transcriptFileName,
          transcript: transcriptJson,
          markers,
        });
      } catch (e) {
        return NextResponse.json(
          { error: 'Failed to parse transcript', rawResponse: transcriptText },
          { status: 500 }
        );
      }
    } else {
      return NextResponse.json({ error: 'No transcript returned' }, { status: 500 });
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}