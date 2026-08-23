import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const publicDir = path.join(process.cwd(), 'public');
    if (!fs.existsSync(publicDir)) {
      return NextResponse.json({ assets: [] });
    }

    const files = fs.readdirSync(publicDir);
    const transcripts = files.filter(f => f.startsWith('transcript-') && f.endsWith('.json'));
    const transcriptTimestamps = new Set(transcripts.map(t => t.replace('transcript-', '').replace('.json', '')));

    const transcriptAssets = transcripts.map(tFile => {
      const timestamp = tFile.replace('transcript-', '').replace('.json', '');
      const aFile = `audio-${timestamp}.mp3`;
      const aFilePath = path.join(publicDir, aFile);
      
      // Only include if both transcript AND audio file exist
      if (!fs.existsSync(aFilePath)) {
        return null;
      }
      
      let transcript = null;
      try {
        const content = fs.readFileSync(path.join(publicDir, tFile), 'utf-8');
        transcript = JSON.parse(content);
      } catch {
        // ignore parse errors
      }

      return {
        timestamp,
        audioFile: aFile,
        transcriptFile: tFile,
        transcript,
        hasTranscript: true
      };
    }).filter(Boolean);

    const allMp3Files = files.filter(f => f.endsWith('.mp3') && !f.startsWith('audio-') && !f.startsWith('ssml'));

    const standaloneAssets = allMp3Files.map(aFile => {
      const fileName = aFile.replace('.mp3', '');
      return {
        timestamp: fileName,
        audioFile: aFile,
        transcriptFile: null,
        transcript: null,
        hasTranscript: false
      };
    });

    const assets = [...transcriptAssets, ...standaloneAssets]
      .sort((a, b) => Number(b.timestamp) - Number(a.timestamp));

    return NextResponse.json({ assets });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}