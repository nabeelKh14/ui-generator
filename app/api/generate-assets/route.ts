import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { scenes, recommendations, creative_direction, metadata } = await req.json();
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'API key is missing' }, { status: 500 });
    }

    const aestheticKeywords = creative_direction?.aesthetic_keywords?.join(', ') || 'modern, clean';
    const typographyBehavior = creative_direction?.typography_behavior || 'restrained';
    const materialLanguage = creative_direction?.material_language || 'glass';
    const title = metadata?.title || 'Video';
    const tone = metadata?.tone || 'professional';

    const userPrompt = `
      You are the Asset Generator Agent.
      Given the following planned scenes and creative direction, generate a list of UI components that need to be created.

      Video: ${title}
      Tone: ${tone}
      Aesthetic Keywords: ${aestheticKeywords}
      Typography Behavior: ${typographyBehavior}
      Material Language: ${materialLanguage}

      Scenes: ${JSON.stringify(scenes)}

      Consider:
      - Use typography components for "${typographyBehavior}" text treatments
      - Use ${materialLanguage} materials for visual effects
      - Match components to: ${aestheticKeywords}

      Return a JSON object with:
      - components: string[] (names of React components needed)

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
    
    let assets = { components: [] };
    try {
      assets = JSON.parse(jsonStr);
    } catch (e) {
      console.warn("Failed to parse asset generation JSON");
    }

    return NextResponse.json({ success: true, assets });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
