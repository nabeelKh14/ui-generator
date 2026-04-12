import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { scenes } = await req.json();
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'API key is missing' }, { status: 500 });
    }

    const userPrompt = `
      You are the Asset Generator Agent. 
      Given the following planned scenes, generate a list of UI components and sound effects that need to be created or fetched.
      
      Scenes: ${JSON.stringify(scenes)}
      
      Return a JSON object with:
      - components: string[] (names of React components needed)
      - sfx: string[] (names of sound effect files needed)
      
      Return ONLY valid JSON.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: userPrompt,
      config: {
        temperature: 0.2,
      }
    });

    let jsonStr = response.text || "{}";
    jsonStr = jsonStr.replace(/^```json?\n/, '').replace(/\n```$/, '');
    
    let assets = { components: [], sfx: [] };
    try {
      assets = JSON.parse(jsonStr);
    } catch (e) {
      console.warn("Failed to parse asset generation JSON");
    }

    return NextResponse.json({ success: true, assets });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
