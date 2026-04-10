import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const draftsDir = path.join(process.cwd(), 'drafts');
    if (!fs.existsSync(draftsDir)) {
      return NextResponse.json({ drafts: [] });
    }

    const files = fs.readdirSync(draftsDir);
    const metaFiles = files.filter(f => f.startsWith('draft-') && f.endsWith('.json'));

    const drafts = metaFiles.map(mFile => {
      const timestamp = mFile.replace('draft-', '').replace('.json', '');
      try {
        const content = fs.readFileSync(path.join(draftsDir, mFile), 'utf-8');
        const meta = JSON.parse(content);
        return {
          timestamp,
          audioFile: meta.audioFile,
          transcriptFile: meta.transcriptFile,
          script: meta.script,
          createdAt: meta.createdAt,
        };
      } catch {
        return null;
      }
    }).filter(Boolean).sort((a: any, b: any) => Number(b?.timestamp || 0) - Number(a?.timestamp || 0));

    return NextResponse.json({ drafts });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { script, audioFile, transcriptFile, transcript, systemPrompt } = await req.json();

    const draftsDir = path.join(process.cwd(), 'drafts');
    if (!fs.existsSync(draftsDir)) {
      fs.mkdirSync(draftsDir, { recursive: true });
    }

    const timestamp = Date.now().toString();
    const draftMeta = {
      timestamp,
      audioFile: audioFile || '',
      transcriptFile: transcriptFile || '',
      script: script || '',
      transcript: transcript || '',
      systemPrompt: systemPrompt || '',
      createdAt: new Date().toISOString(),
    };

    fs.writeFileSync(path.join(draftsDir, `draft-${timestamp}.json`), JSON.stringify(draftMeta, null, 2));

    return NextResponse.json({ success: true, draftId: timestamp });
  } catch (error: any) {
    console.error('Error saving draft:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
