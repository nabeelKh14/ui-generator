import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

interface DraftMetadata {
  topic: string;
  leadStory: string;
  confidence: number;
  stylePreset?: string;
}

interface Draft {
  timestamp: string;
  script: string;
  article?: string;
  audioFile?: string;
  transcriptFile?: string;
  metadata?: DraftMetadata;
  createdAt: string;
}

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
          article: meta.article,
          metadata: meta.metadata,
          createdAt: meta.createdAt,
        } as Draft;
      } catch {
        return null;
      }
    }).filter(Boolean).sort((a, b) => Number(b?.timestamp || 0) - Number(a?.timestamp || 0));

    return NextResponse.json({ drafts });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { script, article, audioFile, transcriptFile, metadata } = await req.json();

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
      article: article || '',
      metadata: metadata || null,
      createdAt: new Date().toISOString(),
    };

    fs.writeFileSync(path.join(draftsDir, `draft-${timestamp}.json`), JSON.stringify(draftMeta, null, 2));

    return NextResponse.json({ success: true, draftId: timestamp });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error saving draft:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
