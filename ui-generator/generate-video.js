const { GoogleGenAI } = require('@google/genai');
const fs = require('fs');
const path = require('path');

// Usage: node generate-video.js [componentName]
// Reads from script-contract.json

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function generateVideo() {
  const componentName = process.argv[2] || 'GeneratedScene';

  if (!process.env.GEMINI_API_KEY) {
    console.error('Error: Please set the GEMINI_API_KEY environment variable.');
    process.exit(1);
  }

  const contractPath = path.join(process.cwd(), 'script-contract.json');
  if (!fs.existsSync(contractPath)) {
    console.error('Error: script-contract.json not found. Please run generate-script.js first.');
    process.exit(1);
  }

  const scriptContract = fs.readFileSync(contractPath, 'utf-8');

  console.log(`Generating React component "${componentName}" from script contract...`);

  const systemInstruction = `
You are the UI Generator Agent for a Remotion video pipeline.
Your job is to read the provided JSON script contract and generate a Remotion React component.

CRITICAL INSTRUCTIONS:
1. You MUST use Remotion's <Sequence> tags to sequence the scenes based on the \`durationInFrames\` provided. Keep a running tally of \`from\` frames.
2. Import the specified backgrounds from \`../components/animations/\` (e.g., \`import Silk from '../components/animations/Silk';\`).
3. You must use \`useCurrentFrame()\` and \`useVideoConfig()\` from 'remotion' if you need to animate the typography layout. Do NOT animate the backgrounds manually, they handle their own time, just pass the props from the JSON.
4. Render the foreground text according to the \`typographyLayout\` specified. 
5. The output must be a single valid React file exporting the component \`${componentName}\`.
6. DO NOT wrap the output in markdown code blocks (\`\`\`tsx). Return ONLY the raw code.

Example structure:
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import Silk from '../components/animations/Silk';

export const ${componentName}: React.FC = () => {
  return (
    <AbsoluteFill style={{ fontFamily: 'Geist Sans', color: '#fff' }}>
      <Sequence from={0} durationInFrames={90}>
        <AbsoluteFill>
          <Silk speed={2} color="#ff0000" />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <h1 style={{ fontSize: '80px' }}>Some text</h1>
          </div>
        </AbsoluteFill>
      </Sequence>
      {/* Next sequences... */}
    </AbsoluteFill>
  );
};
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: "Here is the script contract:\n" + scriptContract,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.1,
      }
    });

    let code = response.text;
    code = code.replace(/^```tsx?\n/, '').replace(/\n```$/, '');
    // Fix common AI syntax errors
    code = code.replace(/import React, 'react';/, "import React from 'react';");
    code = code.replace(/import React, \"react\";/, 'import React from "react";');
    // Fix other common import errors
    code = code.replace(/import (\w+), ['"]([\w\/-]+)['"];/g, "import $1 from '$2';");

    // Ensure the output directory exists
    const outDir = path.join(process.cwd(), 'src', 'compositions');
    if (!fs.existsSync(outDir)) {
      fs.mkdirSync(outDir, { recursive: true });
    }

    const outputPath = path.join(outDir, `${componentName}.tsx`);
    fs.writeFileSync(outputPath, code);

    console.log(`\n✅ Successfully generated video component: ${outputPath}`);
    console.log(`\nTo view it, add it to your src/Root.tsx and run: npm run dev`);

  } catch (error) {
    console.error('Error generating content:', error);
  }
}

generateVideo();
