import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { scene, audioStartTime } = await req.json();

    if (!scene) {
      return NextResponse.json(
        { error: "scene is required" },
        { status: 400 }
      );
    }

    const blocks = (scene.blocks || []).map((block: Record<string, unknown>) => {
      const componentName = toComponentName(block.type as string);
      const props = generateBlockProps(block);
      
      return {
        component: componentName,
        props,
        type: block.type,
        role: block.role_in_shot,
        dominance: block.visual_dominance,
      };
    });

    const sceneCode = generateSceneCode(scene, audioStartTime || 0, blocks);

    return NextResponse.json({
      code: sceneCode,
      scene_id: scene.scene_id,
      duration: scene.duration,
    });
  } catch (error) {
    console.error("Error in generate-scene-code:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}

function toComponentName(type: string): string {
  return type
    .split('_')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function getComponentPath(type: string): string {
  if (type.startsWith('chart_')) {
    const chartType = type.replace('chart_', '');
    return `@/components/charts/${chartType}Chart`;
  }
  if (type === 'kinetic_typography') return '@/components/typography/KineticTypography';
  if (type === 'staggered_text') return '@/components/typography/StaggeredText';
  if (type === 'glitch_text') return '@/components/animations/GlitchText';
  if (type === 'editorial_news') return '@/components/typography/EditorialNews';
  if (type === 'quote_pull') return '@/components/typography/QuotePull';
  if (type === 'timeline_sequence') return '@/components/diagrams/TimelineSequence';
  if (type === 'bento_grid') return '@/components/layouts/BentoGrid';
  if (type === 'data_card' || type === 'metric_card') return '@/components/stats/DataCard';
  if (type === 'counter_number') return '@/components/stats/CounterNumber';
  if (type === 'particle_explosion') return '@/components/animations/Particles';
  if (type === 'silk_background') return '@/components/animations/Silk';
  if (type === 'magic_rings') return '@/components/animations/MagicRings';
  if (type === 'line_waves') return '@/components/animations/LineWaves';
  if (type === 'aurora_blur') return '@/components/animations/AuroraBlur';
  if (type === 'logo_loop') return '@/components/animations/LogoLoop';
  if (type === 'typewriter') return '@/components/animations/Typewriter';
  if (type === 'globe_element') return '@/components/visuals/VisualElements';
  if (type === 'map_element') return '@/components/visuals/VisualElements';
  if (type === 'process_flow') return '@/components/diagrams/ProcessFlow';
  if (type === 'split_screen') return '@/components/layouts/SplitScreen';
  return '@/components/visuals/VisualElements';
}

interface BlockData {
  text_content?: string;
  data_binding?: string;
  entry_behavior?: string;
  active_behavior?: string;
  exit_behavior?: string;
}

function generateBlockProps(block: BlockData): Record<string, unknown> {
  const props: Record<string, unknown> = {
    startFrame: 0,
  };
  
  if (block.text_content) {
    props.text = block.text_content;
  }
  
  if (block.data_binding) {
    try {
      props.data = JSON.parse(block.data_binding);
    } catch {
      props.data = [];
    }
  }
  
  if (block.entry_behavior) {
    props.entryBehavior = block.entry_behavior;
  }
  
  if (block.active_behavior) {
    props.activeBehavior = block.active_behavior;
  }
  
  if (block.exit_behavior) {
    props.exitBehavior = block.exit_behavior;
  }
  
  return props;
}

interface SceneBlock {
  component: string;
  props: Record<string, unknown>;
  type: string;
  role: string;
  dominance: string;
}

interface SceneData {
  blocks?: BlockData[];
  scene_id?: string;
  duration?: number;
  start_time?: number;
  color_overrides?: {
    background?: string;
    primary?: string;
    accent?: string;
  };
}

function generateSceneCode(
  scene: SceneData,
  audioStartTime: number,
  blocks: SceneBlock[]
): string {
  const imports = new Set<string>();
  
  blocks.forEach(block => {
    const path = getComponentPath(block.type);
    imports.add(`import { ${block.component} } from "${path}";`);
  });
  
  const blockElements = blocks.map(block => {
    const propsStr = Object.entries(block.props)
      .map(([k, v]) => `${k}={${typeof v === 'string' ? `"${v}"` : JSON.stringify(v)}}`)
      .join(' ');
    
    return `      <${block.component} ${propsStr} />`;
  }).join('\n');

  return `"use client";
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from "remotion";

${Array.from(imports).join('\n')}

interface SceneProps {
  startFrame?: number;
  colors?: {
    primary?: string;
    accent?: string;
    background?: string;
  };
}

export const SceneComponent: React.FC<SceneProps> = ({ 
  startFrame = ${(scene.start_time ?? 0) * 30}, 
  colors = {} 
}) => {
  const frame = useCurrentFrame();
  const fps = 30;
  
  const bgColor = colors.background || "${scene.color_overrides?.background || '#0a0a0f'}";
  const primaryColor = colors.primary || "${scene.color_overrides?.primary || '#3b82f6'}";
  const accentColor = colors.accent || "${scene.color_overrides?.accent || '#10b981'}";
  
  const entryProgress = interpolate(
    frame,
    [0, 30],
    [0, 1],
    { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
  );
  
  const exitProgress = interpolate(
    frame,
    [${(scene.duration ?? 5) * 30 - 30}, ${(scene.duration ?? 5) * 30}],
    [1, 0],
    { extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) }
  );

  return (
    <AbsoluteFill 
      style={{ 
        backgroundColor: bgColor,
        opacity: Math.min(entryProgress, exitProgress),
      }}
    >
${blockElements}
    </AbsoluteFill>
  );
};

export default SceneComponent;
`;
}
