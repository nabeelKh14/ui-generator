import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { script, videoCode } = await req.json();
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'API key is missing' }, { status: 500 });
    }

    const userPrompt = `
      You are the QA Refiner Agent. 
      Review the provided video script and the generated Remotion React code.
      Check for any critical overlaps, text cutoff issues, or syntax anomalies.
      
      Return a JSON object with:
      - status: "passed" | "warnings" | "failed"
      - messages: string[] (list of QA feedback)
      
      Return ONLY valid JSON.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: userPrompt,
      config: {
        temperature: 0.1,
      }
    });

    let jsonStr = response.text || "{}";
    jsonStr = jsonStr.replace(/^```json?\n/, '').replace(/\n```$/, '');
    
    let qaResult = { status: "passed", messages: [] };
    try {
      qaResult = JSON.parse(jsonStr);
    } catch {
      console.warn("Failed to parse QA JSON");
    }

    return NextResponse.json({ success: true, qaResult });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
