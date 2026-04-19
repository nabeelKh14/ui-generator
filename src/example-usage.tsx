import { processFullScript, generateRemotionCode } from './ScriptParser';

interface ParsedVisual {
  estimatedStartTime: number;
  estimatedDuration: number;
  type: string;
  raw: string;
}

const exampleScript = `Welcome to the future of business intelligence.

In 2024, we launched Intelligence Network to solve a critical problem: making complex data accessible to everyone.

Our platform processes millions of data points in real-time, transforming raw numbers into actionable insights.

The results speak for themselves. Our users have seen a 300% improvement in decision-making speed.

Ready to transform your business? Let's get started.`;

export function runExample() {
  const result = processFullScript(exampleScript);

  console.log('=== PARSED SCRIPT VISUALS ===');
  result.visuals.forEach((v: ParsedVisual, i: number) => {
    console.log(`${i+1}. [${v.estimatedStartTime}s - ${v.estimatedStartTime + v.estimatedDuration}s] ${v.type}: ${v.raw}`);
  });
  console.log(`\nTotal estimated duration: ${result.totalEstimatedDuration}s`);

  const code = generateRemotionCode(exampleScript, 'intelligence-network-audio.mp3');
  console.log('\n=== GENERATED REMOTION CODE ===');
  console.log(code);

  console.log('\n=== USAGE INSTRUCTIONS ===');
  console.log('1. Import the components from ScriptVisuals.tsx');
  console.log('2. Use parseScriptVisuals() on your script text');
  console.log('3. Map the parsed visuals to Remotion scenes');
  console.log('4. Adjust timings based on your actual audio timing');
}