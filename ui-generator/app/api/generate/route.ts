import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { script, voiceId } = await req.json();

    if (!script) {
      return NextResponse.json({ error: 'Script is required' }, { status: 400 });
    }

    if (!process.env.ELEVENLABS_API_KEY || !process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'API keys are missing in .env' }, { status: 500 });
    }

    const publicDir = path.join(process.cwd(), 'public');
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }

    // Strip visual/audio cues so ElevenLabs doesn't read them out loud.
    // Handles multi-line cues, markdown bolding around cues, and bullet points.
    const spokenScript = script
      .replace(/\*\*\s*[\(\[].*?[\)\]]\s*\*\*/gs, '') // Removes **(CUE)**
      .replace(/[\(\[].*?[\)\]]/gs, '')               // Removes (CUE) or [CUE]
      .replace(/^\s*[-*]\s+.+$/gm, '')                // Removes bullet points
      .trim();

    const audioFileName = `audio-${Date.now()}.mp3`;
    const transcriptFileName = `transcript-${Date.now()}.json`;
    const audioPath = path.join(publicDir, audioFileName);
    const transcriptPath = path.join(publicDir, transcriptFileName);

    console.log('Generating audio with ElevenLabs...');
    
    const targetVoiceId = voiceId || '21m00Tcm4TlvDq8ikWAM'; // Default to Rachel if not provided
    const elevenLabsUrl = `https://api.elevenlabs.io/v1/text-to-speech/${targetVoiceId}`;
    
    const ttsResponse = await fetch(elevenLabsUrl, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'xi-api-key': process.env.ELEVENLABS_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: spokenScript,
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.5
        }
      })
    });

    if (!ttsResponse.ok) {
      const errorText = await ttsResponse.text();
      throw new Error(`ElevenLabs API Error: ${ttsResponse.status} ${errorText}`);
    }

    const arrayBuffer = await ttsResponse.arrayBuffer();
    const audioBuffer = Buffer.from(arrayBuffer);
    
    fs.writeFileSync(audioPath, audioBuffer);
    console.log('Audio saved to', audioPath);

    console.log('Getting transcript from Gemini...');
    const result = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                data: audioBuffer.toString('base64'),
                mimeType: 'audio/mp3',
              },
            },
            {
              text: `Please transcribe this audio into a JSON array.
The original script (with stage directions and audio/visual cues in brackets [] or parentheses ()) is below:
---
${script}
---

Your task is to listen to the audio and return a strictly formatted JSON array of events (no markdown code blocks, just raw JSON).
Each object in the array should represent EITHER a spoken phrase OR an audio/visual cue.

If it is a spoken phrase:
- "type": "speech"
- "text": the phrase text exactly as spoken
- "start": start time in seconds (float)
- "end": end time in seconds (float)

If it is an audio/visual cue from the script (e.g. [PAUSE], [FAST], (MUSIC SHIFTS), (SOUND of door slamming), etc.):
- "type": "cue"
- "text": the exact text of the cue from the original script
- "start": the time in seconds (float) where this cue should trigger, based on its position in the script relative to the surrounding spoken words.

Ensure all spoken text and all cues are captured in chronological order, with accurate timestamps. The returned text MUST be valid parseable JSON.`,
            },
          ],
        },
      ],
      config: {
        responseMimeType: 'application/json',
      },
    });

    let transcriptText = result.text;
    if (transcriptText) {
      // Remove any markdown block if it happened to be returned
      transcriptText = transcriptText.replace(/^```json\n/, '').replace(/\n```$/, '');
      
      try {
        const transcriptJson = JSON.parse(transcriptText);
        fs.writeFileSync(transcriptPath, JSON.stringify(transcriptJson, null, 2));
        console.log('Transcript saved to', transcriptPath);
        
        return NextResponse.json({
          success: true,
          audioFile: audioFileName,
          transcriptFile: transcriptFileName,
          transcript: transcriptJson
        });
      } catch (e) {
        console.error('Failed to parse Gemini JSON response:', transcriptText);
        return NextResponse.json({ error: 'Failed to parse transcript', rawResponse: transcriptText }, { status: 500 });
      }
    } else {
       return NextResponse.json({ error: 'No transcript returned by Gemini' }, { status: 500 });
    }

  } catch (error: any) {
    console.error('Error generating asset:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
