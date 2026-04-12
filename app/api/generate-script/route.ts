import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const duration = formData.get('duration');
    const files = formData.getAll('files') as File[];

    if (!duration) {
      return NextResponse.json({ error: 'Duration is required' }, { status: 400 });
    }

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'At least one file is required' }, { status: 400 });
    }

    const parts: any[] = [];
    
    // Add text instructions
    parts.push({
      text: `
You are an expert scriptwriter.
Based on the provided document content, write a script for a video that should be approximately ${duration} seconds long.
A normal speaking rate is about 2.5 words per second. So for a ${duration} second video, write a script of roughly ${Math.round(Number(duration) * 2.5)} words.
The script should be plain text, natural, engaging, and ready to be read by a text-to-speech engine. Do NOT include any formatting like [Upbeat music starts] or Speaker 1:. Just the spoken words.
      `
    });

    // Add each file as inline data
    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      let mimeType = 'text/plain';
      if (file.name.endsWith('.pdf') || file.type === 'application/pdf') {
        mimeType = 'application/pdf';
      } else if (file.name.endsWith('.md')) {
        mimeType = 'text/markdown';
      }
      
      parts.push({
        inlineData: {
          data: buffer.toString('base64'),
          mimeType
        }
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: [{ role: 'user', parts }],
    });

    return NextResponse.json({ script: response.text });
  } catch (error: any) {
    console.error('Error generating script:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
