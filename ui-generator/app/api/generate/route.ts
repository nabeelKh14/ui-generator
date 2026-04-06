import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { script } = await req.json();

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

    // Strip visual/audio cues so ElevenLabs doesn't read them out loud
    // e.g. removes [PAUSE], [FAST], (MUSIC SHIFTS), (SOUND of door slamming)
    const spokenScript = script
      .replace(/\[.*?\]/g, '')
      .replace(/\(.*?\)/g, '')
      .trim();

    const audioFileName = `audio-${Date.now()}.mp3`;
    const transcriptFileName = `transcript-${Date.now()}.json`;
    const audioPath = path.join(publicDir, audioFileName);
    const transcriptPath = path.join(publicDir, transcriptFileName);

    console.log('Generating audio with ElevenLabs...');
    
    const voiceId = 'JBFqnCBsd6RMkjVDRZzb'; // Default voice ID
    const elevenLabsUrl = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`;
    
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
              text: `Please transcribe this audio into a JSON array of phrases. 
The exact text should match what is spoken.
Return the output strictly as a JSON array (no markdown code blocks, just raw JSON) where each object has:
- "text": the phrase text
- "start": start time in seconds (float)
- "end": end time in seconds (float)

Ensure all text is captured, chunked into natural phrases or sentences, with accurate timestamps. The returned text MUST be valid parseable JSON.`,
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
