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
    
    // We want to pass the transcript so it knows the timings if needed,
    // and the original script for context.
    const userPrompt = `
Here is the script for the video:
"${script}"

Here is the generated transcript with phrase-level timestamps:
${transcript}

Please generate the Remotion React component for this video.
We will wrap your generated component in a <Player />. 

CRITICAL REQUIREMENT: Sync the visuals to the audio!
- Use dummy data for \`image\` inside FloatingCard instead of actual images. Pass \`image=""\` to not break rendering, or just omit the \`image\` property entirely if the component allows it. Unsplash URLs are getting blocked.
- For example, if a key phrase starts at 2.5 seconds, use \`const { fps } = useVideoConfig();\` and calculate the frame as \`2.5 * fps\` to start an animation using \`spring\` or \`interpolate\` at that frame.
- You can hardcode the text and timings directly into the component based on the transcript provided above.
- Make sure to use \`<Audio src={staticFile(audioFile)} />\` to play the audio.
- VERY IMPORTANT: When creating wrapper \`div\`s for your scenes or phrases, you MUST style them with \`position: 'absolute', width: '100%', height: '100%'\` so that the absolutely positioned children inside them (like HeroText and FloatingCard) don't collapse into 0px width!

IMPORTANT: Change the import of AiryDesignSystem to:
import { SceneShell, HeroText, FloatingCard, CenterObject, MetaRow, tokens, fadeIn, softSpring } from '../../components/AiryDesignSystem';

Also import Audio, useCurrentFrame, useVideoConfig, spring, interpolate, staticFile from 'remotion'.

Export your component as:
export const GeneratedVideo: React.FC<{ audioFile: string; transcriptFile: string }> = ({ audioFile, transcriptFile }) => { ... }

VERY IMPORTANT: You MUST include "use client"; at the very top of the generated code!
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.2, // Low temperature for code consistency
      }
    });

    let code = response.text;
    
    if (code) {
      // Strip markdown formatting if the model accidentally included it
      code = code.replace(/^```tsx?\n/, '').replace(/\n```$/, '');
      
      const outputPath = path.join(process.cwd(), 'app', 'preview', 'GeneratedVideo.tsx');
      fs.writeFileSync(outputPath, code);

      // Save as draft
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

      console.log(`✅ Successfully generated video component: ${outputPath}`);
      console.log(`💾 Saved draft: draft-${timestamp}`);
      return NextResponse.json({ success: true, draftId: timestamp });
    } else {
      return NextResponse.json({ error: 'No code returned by Gemini' }, { status: 500 });
    }

  } catch (error: any) {
    console.error('Error generating video code:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
