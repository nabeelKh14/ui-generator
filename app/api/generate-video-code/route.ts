import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';

const MAX_INPUT_LENGTH = 100000;

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { script, transcript, audioFile, transcriptFile, systemPrompt, stylePreset } = await req.json();

    if (!script && !transcript) {
      return NextResponse.json({ error: 'Script or transcript is required' }, { status: 400 });
    }

    if (script && typeof script === 'string' && script.length > MAX_INPUT_LENGTH) {
      return NextResponse.json(
        { error: `Script exceeds maximum length of ${MAX_INPUT_LENGTH} characters` },
        { status: 400 }
      );
    }

    if (transcript && typeof transcript === 'string' && transcript.length > MAX_INPUT_LENGTH) {
      return NextResponse.json(
        { error: `Transcript exceeds maximum length of ${MAX_INPUT_LENGTH} characters` },
        { status: 400 }
      );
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

CRITICAL REQUIREMENT 1: FPS AWARENESS
- ALWAYS use \`useVideoConfig().fps\` to get the frame rate (default is 30, but can be 24, 25, 60, etc.)
- Calculate frame as \`time * fps\` to start animations using \`interpolate\`.
- NEVER hardcode \`30\` in your frame calculations - always use the fps value from useVideoConfig()
- \`<Audio src={staticFile(audioFile)} />\` for voiceover.

CRITICAL REQUIREMENT 2: VISUALS
- DO NOT use @remotion/skia, @remotion/transitions, or @react-three/fiber. They are not installed.
- Use standard React components, CSS, and basic Remotion primitives (Sequence, AbsoluteFill, Img, interpolate).
- DO NOT render any subtitles, captions, or text overlays from the transcript. Voiceover only - no on-screen text for spoken words.
- The JSON transcript is an array of objects: `[{ start: number, end: number, text: string }]` - use this for timing reference only, NOT for display.
- VERY IMPORTANT: Remotion's interpolate() ONLY accepts numbers! NEVER pass arrays of color strings (e.g. ['#FFF', '#000']) to interpolate. If you need to interpolate colors, interpolate between 0 and 1, then conditionally select the color (e.g. const c = val > 0.5 ? '#FFF' : '#000').
- Ensure each scene is broken down modularly inside the main component so we can edit it later scene-by-scene.

CRITICAL REQUIREMENT 3: DESIGN SYSTEM (${stylePreset || 'Brand Master V2'})
- You MUST strictly adhere to the requested visual style preset: ${stylePreset || 'Brand Master V2'}.
- IF the preset is "figma_modern", USE THESE PROPERTIES:
  - Palette: Background (#f8f9fa), Primary (#111827), Secondary (#6b7280), Accents (["#18A0FB", "#A259FF", "#F24E1E", "#1BC47D"]).
  - Typography: Inter Tight for headings, Inter for body text. Style: ui_focused_premium.
  - Motion: snappy_springs_with_overshoot (stagger elements 80-120ms, use ease-out elastic or bounce).
  - Transition: fluid_spatial_morph.
  - Chart Style: glassmorphism_3d_gradient.
  - Shape Language: squircles_and_nested_radii.
  - Textures: subtle_dot_grid_with_blur.
  - UI Treatment: layered_glassmorphism_cards.
  - 3D Policy: hero_moments (allow subtle 3D transforms for emphasis).
  - Caption Style: floating_pill_dynamic (a dynamic pill-shaped background with smooth transitions).
  - Emphasis Style: glow_effect (neon glow and scale).
- IMPORTANT TYPING HINT: ALWAYS declare the tokens object like "const tokens: any = { ... }" to avoid TypeScript reference errors during build. NEVER just do "const tokens = { ... }". AND ALWAYS explicitly import Img from remotion.

CRITICAL REQUIREMENT 4: VISUAL DATA MARKERS
The script may contain visual data markers. Parse and render these appropriately:

1. [CHART type="line" data="BTC:24h:67000-62000" label="Bitcoin Price"]
   → Render as animated SVG line chart with the specified data points
   → Use design system colors (accent color for line, secondary for grid)

2. [CHART type="bar" data="AAPL,GOOGL,MSFT:5.2,3.8,4.1" label="Q1 Returns %"]
   → Render as animated bar chart with labels below each bar

3. [CHART type="area" data="ETH:7d:2800-3200" label="Ethereum Trend"]
   → Render as filled area chart with gradient

4. [STAT value="$1.32T" label="Market Cap" change="+2.1%"]
   → Render as large number (120px font) with label and percentage change
   → Green for positive change, red for negative

5. [TIMELINE events="Mar-2020:Crypto-boom,Mar-2023:Bank-crisis"]
   → Render as horizontal timeline with event markers
   → Animate markers appearing sequentially

6. [COMPARE A="Bull-case" B="Bear-case" data="+15% vs -8%"]
   → Render as side-by-side comparison with values highlighted

7. [MAP regions="US,EU,Asia" highlight="Asia crypto adoption"]
   → Render as simple SVG world map with highlighted regions

Use the transcript timing to determine when to animate these visual elements in.
Extract numeric data from the marker attributes and use interpolate() for smooth animations.

CRITICAL REQUIREMENT 5: SCENE-BY-SCENE AUTONOMY
- Define an array of \`scenes\` within the file with start, duration, and component props so our UI can parse and edit them.

Also import Audio, useCurrentFrame, useVideoConfig, interpolate, staticFile, Sequence from 'remotion'.

Export your component as:
export const GeneratedVideo: React.FC<{ audioFile: string; transcriptFile: string; transcriptData?: any[]; fps?: number }> = ({ audioFile, transcriptFile, transcriptData, fps }) => { ... }

VERY IMPORTANT: You MUST include "use client"; at the very top of the generated code!
Return ONLY the raw React code. DO NOT wrap it in markdown code blocks (\`\`\`). Do NOT include any conversational text like "Here is the code".
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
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

    } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
