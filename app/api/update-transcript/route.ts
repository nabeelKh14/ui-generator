import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function POST(req: Request) {
  try {
    const { fileName, content } = await req.json();
    if (!fileName || !content) {
      return NextResponse.json({ error: 'fileName and content are required' }, { status: 400 });
    }
    const filePath = path.join(process.cwd(), 'public', fileName);
    // Parse to ensure it's valid JSON before saving, but save it nicely formatted
    const parsed = JSON.parse(content);
    fs.writeFileSync(filePath, JSON.stringify(parsed, null, 2), 'utf-8');
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error updating transcript:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
