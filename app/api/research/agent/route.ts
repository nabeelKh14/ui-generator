import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

export async function POST(req: Request) {
  try {
    const { systemInstruction, prompt, apiKey, model = 'gemini-3.1-pro-preview' } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    // Use Anthropic if user provided a key
    if (apiKey && apiKey.startsWith('sk-ant')) {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-3-7-sonnet-20250219',
          max_tokens: 4000,
          system: systemInstruction,
          messages: [{ role: 'user', content: prompt }],
        }),
      });
      const d = await r.json();
      if (d.error) throw new Error(d.error.message);
      return NextResponse.json({ result: d.content?.[0]?.text || '' });
    } 
    
    // Fall back to Gemini
    else if (process.env.GEMINI_API_KEY) {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: prompt,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        }
      });
      return NextResponse.json({ result: response.text });
    } else {
      return NextResponse.json({ error: 'No API key provided and no fallback Gemini key found in server.' }, { status: 500 });
    }
    } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Agent API error:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
