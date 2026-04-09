import { processFullScript, generateRemotionCode, exampleScript } from './ScriptParser';

// Parse the example script
const result = processFullScript(exampleScript);

console.log('=== PARSED SCRIPT VISUALS ===');
result.visuals.forEach((v, i) => {
  console.log(`${i+1}. [${v.estimatedStartTime}s - ${v.estimatedStartTime + v.estimatedDuration}s] ${v.type}: ${v.raw}`);
});
console.log(`\nTotal estimated duration: ${result.totalEstimatedDuration}s`);

// Generate Remotion code
const code = generateRemotionCode(exampleScript, 'intelligence-network-audio.mp3');
console.log('\n=== GENERATED REMOTION CODE ===');
console.log(code);

// To use in your project:
// 1. Import the components from ScriptVisuals.tsx
// 2. Use parseScriptVisuals() on your script text
// 3. Map the parsed visuals to Remotion scenes
// 4. Adjust timings based on your actual audio timing
