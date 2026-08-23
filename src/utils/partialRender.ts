import type { EditableScenePlan, AudioSnippet, PartialRenderResult } from '../types/scene-editor';

interface BlockLike {
  type: string;
  entry_behavior?: string;
  data_binding?: string;
  [key: string]: unknown;
}

interface PartialRenderOptions {
  scene: EditableScenePlan;
  audioSnippet?: AudioSnippet;
  voiceId?: string;
}

export async function generateAudioSnippet(
  options: PartialRenderOptions
): Promise<Blob | null> {
  if (!options.audioSnippet?.script) {
    return null;
  }

  try {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        script: options.audioSnippet.script,
        voiceId: options.voiceId || '21m00Tcm4TlvDq8ikWAM',
        generateSSML: false,
      }),
    });

    if (!res.ok) {
      throw new Error('Failed to generate audio');
    }

    const data = await res.json();
    
    if (data.audioFile) {
      const audioRes = await fetch(`/${data.audioFile}`);
      return await audioRes.blob();
    }

    return null;
  } catch (error) {
    console.error('Error generating audio snippet:', error);
    return null;
  }
}

export async function extractAudioSegment(
  audioUrl: string,
  startTime: number,
  endTime: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    const audio = new Audio(audioUrl);
    
    audio.addEventListener('loadedmetadata', () => {
      const duration = endTime - startTime;
      
      const canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 1;
      
      const context = new AudioContext();
      const source = context.createMediaElementSource(audio);
      const processor = context.createScriptProcessor(4096, 1, 1);
      
      const chunks: Float32Array[] = [];
      
      processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        chunks.push(new Float32Array(inputData));
      };
      
      source.connect(processor);
      processor.connect(context.destination);
      
      audio.addEventListener('ended', () => {
        context.close();
        
        const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
        const mergedData = new Float32Array(totalLength);
        let offset = 0;
        
        for (const chunk of chunks) {
          mergedData.set(chunk, offset);
          offset += chunk.length;
        }
        
        const wavBlob = createWavBlob(mergedData, (audio as any).sampleRate || 44100);
        resolve(wavBlob);
      });
      
      audio.addEventListener('error', () => {
        context.close();
        resolve(null);
      });
      
      audio.currentTime = startTime;
      audio.play();
      
      setTimeout(() => {
        audio.pause();
      }, duration * 1000);
    });
    
    audio.addEventListener('error', () => {
      resolve(null);
    });
  });
}

function createWavBlob(samples: Float32Array, sampleRate: number): Blob {
  const numChannels = 1;
  const bitsPerSample = 16;
  const bytesPerSample = bitsPerSample / 8;
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  
  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };
  
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);
  
  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    offset += 2;
  }
  
  return new Blob([buffer], { type: 'audio/wav' });
}

export function generateSceneCode(
  scene: EditableScenePlan,
  audioStartTime: number
): string {
  const blocksCode = (scene.blocks as BlockLike[]).map((block) => {
    return `
    <${toComponentName(block.type)}
      startFrame=${block.entry_behavior === 'fade_in' ? '0' : '{startFrame}'}
      duration=${scene.duration * 30}
      ${generateBlockProps(block)}
    />`;
  }).join('');

  const importStatements = (scene.blocks as BlockLike[]).map((block) => {
    const componentName = toComponentName(block.type);
    return `import { ${componentName} } from "@/components/${getComponentPath(block.type)}";`;
  }).join('\n');

  return `
"use client";
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from "remotion";
${importStatements}

export const SceneComponent: React.FC<{ startFrame?: number }> = ({ startFrame = 0 }) => {
  const frame = useCurrentFrame();
  
  const opacity = interpolate(frame, [0, 15], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "${scene.color_overrides?.background || '#0a0a0f'}", opacity }}>
      ${blocksCode}
    </AbsoluteFill>
  );
};
`;
}

function toComponentName(type: string): string {
  return type
    .split('_')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function extractComponentName(blockStr: string): string {
  const match = blockStr.match(/<(\w+)/);
  return match ? match[1] : 'Component';
}

function getComponentPath(type: string): string {
  if (type.startsWith('chart_')) return `charts/${type.replace('_', '')}`;
  if (type.startsWith('kinetic') || type.startsWith('staggered') || type.startsWith('glitch')) {
    return `typography/${type.replace('_', '')}`;
  }
  if (type === 'timeline_sequence') return 'diagrams/timelineSequence';
  if (type === 'bento_grid') return 'layouts/bentoGrid';
  if (type === 'data_card' || type === 'metric_card') return 'stats/dataCard';
  if (type === 'counter_number') return 'stats/counterNumber';
  return `visuals/${type.replace('_', '')}`;
}

function generateBlockProps(block: BlockLike): string {
  const props: string[] = [];
  
  if (block.text_content) {
    props.push(`text="${block.text_content}"`);
  }
  
  if (block.data_binding) {
    try {
      const data = JSON.parse(block.data_binding);
      props.push(`data={${JSON.stringify(data)}}`);
    } catch {
      props.push(`dataBinding="${block.data_binding}"`);
    }
  }
  
  props.push(`visualDominance={${block.visual_dominance}}`);
  
  return props.length > 0 ? '\n      ' + props.join('\n      ') + '\n    ' : '';
}

export async function renderSingleScene(
  options: PartialRenderOptions
): Promise<PartialRenderResult | null> {
  try {
    let audioBlob: Blob | null | undefined;
    
    if (options.audioSnippet) {
      if (options.audioSnippet.script) {
        audioBlob = await generateAudioSnippet(options);
      }
    }
    
    const sceneCode = generateSceneCode(options.scene, 0);
    
    return {
      videoBlob: new Blob([sceneCode], { type: 'text/plain' }),
      audioBlob: audioBlob ?? undefined,
      duration: options.scene.duration,
    };
  } catch (error) {
    console.error('Error rendering single scene:', error);
    return null;
  }
}
