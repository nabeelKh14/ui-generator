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
Here is the original script for the video (which includes stage, audio, and visual cues):
"${script}"

Here is the generated JSON timeline with phrase-level timestamps AND extracted audio/visual cues:
${transcript}

Please generate the Remotion React component for this video.
We will wrap your generated component in a <Player />. 

CRITICAL REQUIREMENT 1: SYNC THE VISUALS TO AUDIO
- The transcript JSON contains objects with \`type: "speech"\` and \`type: "cue"\`.
- The \`type: "speech"\` objects represent the spoken voiceover.
- The \`type: "cue"\` objects represent stage directions, visuals, and sound effects from the original script, aligned to the correct timestamps!
- For example, if a cue starts at 2.5 seconds, use \`const { fps } = useVideoConfig();\` and calculate the frame as \`2.5 * fps\` to start an animation using \`interpolate\` at that frame.
- ALWAYS pass frame numbers (not seconds) to the \`interpolate()\` function.
- IMPORTANT: When defining arrays for \`interpolate\`, the input range MUST be strictly monotonically increasing (e.g. \`[10, 20, 30]\`, not \`[20, 10, 30]\` or \`[10, 10, 20]\`), otherwise Remotion will throw a fatal error.
- You can hardcode the text and timings directly into the component based on the transcript provided above.
- Make sure to use \`<Audio src={staticFile(audioFile)} />\` to play the main voiceover audio.

CRITICAL REQUIREMENT 2: FILTERING MECHANISM FOR AUDIO/VISUAL CUES
- DO NOT display the \`type: "cue"\` text on the screen! They are instructions, not spoken words.
- However, you MUST translate these cues into actual Remotion code using the \`<Audio>\` and \`<Sequence>\` components.
- If a cue mentions background music (e.g., "tense electronic music"), add an \`<Audio src={staticFile('music.mp3')} volume={0.8} />\` inside a \`<Sequence>\`.
- You can animate the \`volume\` prop using \`interpolate()\` if a cue says "(MUSIC SHIFTS to...)" to create crossfades or volume swells.
- If a cue mentions a sound effect (e.g., "(SOUND of door slamming)"), insert a short \`<Audio src={staticFile('sfx.mp3')} />\` component wrapped in a \`<Sequence>\` that starts at the exact frame corresponding to that cue's \`start\` time.
- Use \`@remotion/media-utils\` features like \`useAudioData\` and \`visualizeAudio\` if you need to create audio-reactive visual elements (like pulsing frequencies) when a cue describes a "pulsing beat" or "audio reactive".

- VERY IMPORTANT: When creating wrapper \`div\`s for your scenes or phrases, you MUST style them with \`position: 'absolute', width: '100%', height: '100%'\` so that the absolutely positioned children inside them don't collapse into 0px width!

Also import Audio, useCurrentFrame, useVideoConfig, interpolate, staticFile, Sequence from 'remotion'.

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
