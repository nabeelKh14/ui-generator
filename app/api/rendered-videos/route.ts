import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const publicDir = path.join(process.cwd(), 'public');
    if (!fs.existsSync(publicDir)) {
      return NextResponse.json({ videos: [] });
    }

    const files = fs.readdirSync(publicDir);
    const renders = files.filter(f => f.startsWith('render-') && f.endsWith('.mp4'));

    const videos = renders.map(rFile => {
      const timestamp = rFile.replace('render-', '').replace('.mp4', '');
      
      return {
        timestamp,
        fileName: rFile,
        url: `/${rFile}`,
      };
    }).sort((a, b) => Number(b.timestamp) - Number(a.timestamp));

    return NextResponse.json({ videos });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
