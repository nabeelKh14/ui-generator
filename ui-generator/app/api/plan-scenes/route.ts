import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { script, transcript } = await req.json();
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'API key is missing' }, { status: 500 });
    }

    const userPrompt = `
      You are the Scene Planner Agent. 
      Analyze the following script and timeline transcript and output a JSON array of planned scenes.
      Each scene should have:
      - title (string)
      - visual_concept (string)
      - recommended_duration (number in seconds)
      
      Script: ${script}
      
      Return ONLY valid JSON.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: userPrompt,
      config: {
        temperature: 0.2,
      }
    });

    let jsonStr = response.text || "[]";
    jsonStr = jsonStr.replace(/^```json?\n/, '').replace(/\n```$/, '');
    
    let scenes = [];
    try {
      scenes = JSON.parse(jsonStr);
    } catch (e) {
      console.warn("Failed to parse scene plan JSON");
    }

    return NextResponse.json({ success: true, scenes });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
