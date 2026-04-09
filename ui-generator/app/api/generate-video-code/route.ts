import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { script, transcript, audioFile, transcriptFile, systemPrompt } = await req.json();

    if (!script && !transcript) {
      return NextResponse.json({ error: 'Script or transcript is required' }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'API key is missing' }, { status: 500 });
    }

    console.log('Generating video code with Gemini...');
    
    // Director Pipeline - Motion Composer
    const userPrompt = `
Here is the original script for the video:
"${script}"

Here is the generated JSON timeline:
${transcript}

Please generate the Remotion React component for this video.
We will wrap your generated component in a <Player />. 

CRITICAL REQUIREMENT 1: SYNC THE VISUALS TO AUDIO
- Calculate frame as \`time * fps\` to start animations using \`interpolate\`.
- \`<Audio src={staticFile(audioFile)} />\` for voiceover.

CRITICAL REQUIREMENT 2: VISUALS
- DO NOT use @remotion/skia, @remotion/transitions, or @react-three/fiber. They are not installed.
- Use standard React components, CSS, and basic Remotion primitives (Sequence, AbsoluteFill, Img, interpolate).
- Implement stylized captioning similar to \`remotion-subtitles\` by parsing the transcript data and rendering text dynamically using \`Sequence\` and \`interpolate\`.
- \`transcriptFile\` is a URL to the JSON file (e.g. "transcript-123.json"). You MUST fetch it inside \`GeneratedVideo\` using \`useEffect\` (and use \`delayRender\`/\`continueRender\` from \`remotion\` so it waits for the data). 
- The JSON transcript is an array of objects: \`[{ start: number, end: number, text: string }]\`.
- VERY IMPORTANT: Remotion's \`interpolate()\` ONLY accepts numbers! NEVER pass arrays of color strings (e.g. \`['#FFF', '#000']\`) to \`interpolate\`. If you need to interpolate colors, interpolate between 0 and 1, then conditionally select the color (e.g. \`const c = val > 0.5 ? '#FFF' : '#000'\`).
- Ensure each scene is broken down modularly inside the main component so we can edit it later scene-by-scene.

CRITICAL REQUIREMENT 3: DESIGN SYSTEM (BRAND MASTER V2)
- You MUST strictly adhere to the "Brand Master V2" design system below.
- Use the Dark Mode (Broadcast) palette: Background (#080808), Surface (#0e0e0e), Card (#111111), Red Accent (#E3120B), Blue Accent (#0033FF), Signal Green (#4DFF6E), Signal Red (#FF4D4D).
- Use the fonts: Syne (Display/Headline/Body) and Syne Mono (Labels/Eyebrows). Note: Since webfonts cause issues in screen recordings, use safe system fallbacks for animated elements (\`font-family: 'Syne', sans-serif\` or \`font-family: 'Syne Mono', monospace\`).
- Animations MUST be CSS/interpolation driven (e.g., \`stroke-dashoffset\` for lines, \`scaleY\` for bars, \`opacity\`).
- Motion Timing: Entry animations should take 600-1200ms (18-36 frames at 30fps). Easing should be \`ease-out\`. Stagger sequential items by 80-120ms (3-4 frames).
- Visual Style: Flat, terminal-dark, high-contrast, no gradients, no glowing drop shadows. Negative space is editorial and generous. Max 2 data colors per chart.
- IMPORTANT TYPING HINT: ALWAYS declare the tokens object like \`const tokens: any = { ... }\` to avoid TypeScript reference errors during build. NEVER just do \`const tokens = { ... }\`. AND ALWAYS explicitly import \`Img\` from remotion.

CRITICAL REQUIREMENT 4: SCENE-BY-SCENE AUTONOMY
- Define an array of \`scenes\` within the file with start, duration, and component props so our UI can parse and edit them.

Also import Audio, useCurrentFrame, useVideoConfig, interpolate, staticFile, Sequence from 'remotion'.

Export your component as:
export const GeneratedVideo: React.FC<{ audioFile: string; transcriptFile: string }> = ({ audioFile, transcriptFile }) => { ... }

VERY IMPORTANT: You MUST include "use client"; at the very top of the generated code!
Return ONLY the raw React code. DO NOT wrap it in markdown code blocks (\`\`\`). Do NOT include any conversational text like "Here is the code".
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.2,
      }
    });

    let code = response.text;
    
    if (code) {
      const codeBlockMatch = code.match(/```(?:tsx|jsx|ts|js|javascript|typescript)?\n([\s\S]*?)```/);
      if (codeBlockMatch) {
        code = codeBlockMatch[1];
      } else {
        code = code.replace(/^```tsx?\n/, '').replace(/\n```$/, '');
      }
      
      const outputPath = path.join(process.cwd(), 'app', 'preview', 'GeneratedVideo.tsx');
      fs.writeFileSync(outputPath, code);

      const draftsDir = path.join(process.cwd(), 'drafts');
      if (!fs.existsSync(draftsDir)) fs.mkdirSync(draftsDir, { recursive: true });
      const timestamp = Date.now().toString();
      const draftMeta = {
        timestamp,
        audioFile,
        transcriptFile,
        script,
        transcript,
        createdAt: new Date().toISOString(),
      };
      fs.writeFileSync(path.join(draftsDir, `draft-${timestamp}.json`), JSON.stringify(draftMeta, null, 2));
      fs.writeFileSync(path.join(draftsDir, `draft-${timestamp}.tsx`), code);

      return NextResponse.json({ success: true, draftId: timestamp });
    } else {
      return NextResponse.json({ error: 'No code returned by Gemini' }, { status: 500 });
    }

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
