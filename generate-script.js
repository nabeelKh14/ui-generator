const { GoogleGenAI } = require('@google/genai');
const fs = require('fs');
const path = require('path');

// Usage: node generate-script.js "A video about my new AI startup"

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function generateScript() {
  const userPrompt = process.argv[2];

  if (!userPrompt) {
    console.error('Error: Please provide a prompt. Example: node generate-script.js "A video about my new app"');
    process.exit(1);
  }

  if (!process.env.GEMINI_API_KEY) {
    console.error('Error: Please set the GEMINI_API_KEY environment variable.');
    process.exit(1);
  }

  console.log(`Generating script JSON for prompt: "${userPrompt}"...`);

  const systemInstruction = `
You are the Art Director and Script Writer for a video automation pipeline.
Your job is to break down the user's prompt into a sequence of scenes and output a strictly typed JSON contract.

You have access to the following high-fidelity background components:
1. "Silk": Smooth, flowing liquid silk. Good for luxury, smooth transitions, premium feel. Props: speed, color.
2. "LineWaves": Techy, wavy lines. Good for data, speed, technology, AI. Props: speed, color1, color2, warpIntensity.
3. "Particles": Floating particles. Good for space, connection, network, ethereal vibes. Props: speed, particleColors.
4. "Grainient": Animated grainy gradient. Good for modern SaaS, subtle backgrounds. Props: color1, color2, color3, timeSpeed.
5. "MagicRings": Glowing tech rings. Good for cybersecurity, magic, futuristic. Props: color, colorTwo, speed.
6. "None": Plain background.

You must output valid JSON matching this schema exactly:
{
  "theme": {
    "fontFamily": "string (e.g., 'Geist Sans', 'Satoshi', 'Inter')",
    "textColor": "string (hex code)"
  },
  "scenes": [
    {
      "id": "string",
      "text": "string (The phrase to be spoken/displayed)",
      "durationInFrames": number (assume 30fps. e.g., 90 = 3 seconds),
      "artDirection": {
        "background": "string (one of the components listed above)",
        "backgroundProps": {
           // keys and values matching the component
        },
        "typographyLayout": "string (e.g., 'CenterMassive', 'LeftAlignedSplitScreen', 'BottomThird')"
      }
    }
  ]
}

DO NOT wrap the output in markdown code blocks, just return raw JSON.
`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: userPrompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.4,
        responseMimeType: "application/json",
      }
    });

    let jsonString = response.text;
    
    // Write to a temporary JSON file
    const outputPath = path.join(process.cwd(), 'script-contract.json');
    fs.writeFileSync(outputPath, jsonString);

    console.log(`\n✅ Successfully generated script contract: ${outputPath}`);

  } catch (error) {
    console.error('Error generating script:', error);
  }
}

generateScript();
