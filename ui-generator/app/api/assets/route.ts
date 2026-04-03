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

    const assets = transcripts.map(tFile => {
      const timestamp = tFile.replace('transcript-', '').replace('.json', '');
      const aFile = `audio-${timestamp}.mp3`;
      
      let transcript = null;
      try {
        const content = fs.readFileSync(path.join(publicDir, tFile), 'utf-8');
        transcript = JSON.parse(content);
      } catch (e) {
        // ignore parse errors
      }

      return {
        timestamp,
        audioFile: aFile,
        transcriptFile: tFile,
        transcript
      };
    }).sort((a, b) => Number(b.timestamp) - Number(a.timestamp));

    return NextResponse.json({ assets });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
