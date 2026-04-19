import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { prompt, componentName } = await req.json();

    if (!prompt || !componentName) {
      return NextResponse.json({ error: 'Prompt and componentName are required' }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'API key is missing' }, { status: 500 });
    }

    const userPrompt = `
Generate a React functional component named "${componentName}" based on this prompt:
"${prompt}"

Use Tailwind CSS for styling. You can use framer-motion if animation is needed.
Ensure the component is responsive and visually matches the dark mode "Intelligence Network" aesthetic.
Return ONLY the raw TypeScript React (.tsx) code. Do not include markdown codeblocks or any conversational text.
It should be exported as a default export or named export.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: userPrompt,
      config: {
        temperature: 0.2,
      }
    });

    let code = response.text;
    
    if (code) {
      code = code.replace(/^```tsx?\n/, '').replace(/\n```$/, '');
      
      const componentsDir = path.join(process.cwd(), 'components', 'generated');
      if (!fs.existsSync(componentsDir)) {
        fs.mkdirSync(componentsDir, { recursive: true });
      }

      const outputPath = path.join(componentsDir, `${componentName}.tsx`);
      fs.writeFileSync(outputPath, code);

      return NextResponse.json({ success: true, path: `components/generated/${componentName}.tsx` });
    } else {
      return NextResponse.json({ error: 'No code returned by Gemini' }, { status: 500 });
    }

    } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error generating component:', error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}