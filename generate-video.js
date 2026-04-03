const { GoogleGenAI } = require('@google/genai');
const fs = require('fs');
const path = require('path');

// Usage: node generate-video.js "A video about my new AI startup" "AiStartupVideo"

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function generateVideo() {
  const userPrompt = process.argv[2];
  const componentName = process.argv[3] || 'GeneratedScene';

  if (!userPrompt) {
    console.error('Error: Please provide a prompt. Example: node generate-video.js "A video about my new app"');
    process.exit(1);
  }

  if (!process.env.GEMINI_API_KEY) {
    console.error('Error: Please set the GEMINI_API_KEY environment variable.');
    process.exit(1);
  }

  console.log(`Generating "${componentName}" based on prompt: "${userPrompt}"...`);

  // Load the system prompt that contains the design system instructions
  const systemInstruction = fs.readFileSync(path.join(process.cwd(), 'system-prompt.md'), 'utf-8');

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.2, // Low temperature for code consistency
      }
    });

    let code = response.text;
    // Strip markdown formatting if the model accidentally included it
    code = code.replace(/^```tsx?\n/, '').replace(/\n```$/, '');
    
    // Auto-replace the component name if the model used a generic one
    code = code.replace(/export const \w+ : React\.FC/g, `export const ${componentName} : React.FC`);

    const outputPath = path.join(process.cwd(), 'src', 'compositions', `${componentName}.tsx`);
    fs.writeFileSync(outputPath, code);

    console.log(`\n✅ Successfully generated video component: ${outputPath}`);
    console.log(`\nTo view it, add it to your src/Root.tsx and run: npm run dev`);

  } catch (error) {
    console.error('Error generating content:', error);
  }
}

generateVideo();
