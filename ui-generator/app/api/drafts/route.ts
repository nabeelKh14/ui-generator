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
    }).filter(Boolean).sort((a, b) => Number(b.timestamp) - Number(a.timestamp));

    return NextResponse.json({ drafts });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
