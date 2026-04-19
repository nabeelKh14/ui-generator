import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

interface LayerBlock {
  type: string;
  text_content?: string;
  data_binding?: string;
  entry_behavior?: string;
  active_behavior?: string;
  exit_behavior?: string;
  startTime?: number;
}

interface SceneInput {
  scene_id?: string;
  duration?: number;
  start_time?: number;
  blocks?: LayerBlock[];
  color_overrides?: {
    background?: string;
    primary?: string;
    accent?: string;
  };
}

interface SpecInput {
  scenes?: SceneInput[];
}

function toComponentName(type: string): string {
  return type
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

function getComponentPath(type: string): string {
  if (type.startsWith("chart_")) {
    const chartType = type.replace("chart_", "");
    return `@/components/charts/${chartType}Chart`;
  }
  switch (type) {
    case "kinetic_typography":
      return "@/components/typography/KineticTypography";
    case "staggered_text":
      return "@/components/typography/StaggeredText";
    case "glitch_text":
      return "@/components/animations/GlitchText";
    case "editorial_news":
      return "@/components/typography/EditorialNews";
    case "quote_pull":
      return "@/components/typography/QuotePull";
    case "timeline_sequence":
      return "@/components/diagrams/TimelineSequence";
    case "bento_grid":
      return "@/components/layouts/BentoGrid";
    case "data_card":
    case "metric_card":
      return "@/components/stats/DataCard";
    case "counter_number":
      return "@/components/stats/CounterNumber";
    case "particle_explosion":
      return "@/components/animations/Particles";
    case "silk_background":
      return "@/components/animations/Silk";
    case "magic_rings":
      return "@/components/animations/MagicRings";
    case "line_waves":
      return "@/components/animations/LineWaves";
    case "aurora_blur":
      return "@/components/animations/AuroraBlur";
    case "logo_loop":
      return "@/components/animations/LogoLoop";
    case "typewriter":
      return "@/components/animations/Typewriter";
    case "globe_element":
    case "map_element":
    case "process_flow":
    case "split_screen":
      return "@/components/visuals/VisualElements";
    default:
      return "@/components/visuals/VisualElements";
  }
}

function generateBlockProps(block: LayerBlock): Record<string, unknown> {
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

  if (block.entry_behavior) props.entryBehavior = block.entry_behavior;
  if (block.active_behavior) props.activeBehavior = block.active_behavior;
  if (block.exit_behavior) props.exitBehavior = block.exit_behavior;

  return props;
}

interface ParsedScene {
  sceneId: string;
  startFrame: number;
  durationFrames: number;
  blockElements: string;
  colors: {
    background: string;
    primary: string;
    accent: string;
  };
}

function parseScene(scene: SceneInput, index: number): ParsedScene {
  const blocks = (scene.blocks || []).map((block) => {
    const componentName = toComponentName(block.type);
    const props = generateBlockProps(block);
    return { component: componentName, props, type: block.type };
  });

  const blockElements = blocks
    .map((block) => {
      const propsStr = Object.entries(block.props)
        .map(
          ([k, v]) =>
            `${k}={${typeof v === "string" ? `"${v}"` : JSON.stringify(v)}}`
        )
        .join(" ");

      return `      <${block.component} ${propsStr} />`;
    })
    .join("\n");

  const startFrame = Math.round((scene.start_time || 0) * 30);
  const durationFrames = Math.round((scene.duration || 5) * 30);

  return {
    sceneId: scene.scene_id || `scene_${index}`,
    startFrame,
    durationFrames,
    blockElements,
    colors: {
      background: scene.color_overrides?.background || "#0a0a0f",
      primary: scene.color_overrides?.primary || "#3b82f6",
      accent: scene.color_overrides?.accent || "#10b981",
    },
  };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { spec, audioFile, transcriptFile, stylePreset } = body as {
      spec?: SpecInput;
      audioFile?: string;
      transcriptFile?: string;
      stylePreset?: string;
    };

    if (!spec?.scenes || spec.scenes.length === 0) {
      return NextResponse.json(
        { error: "Spec with scenes is required" },
        { status: 400 }
      );
    }

    const parsedScenes = spec.scenes.map((scene, index) => parseScene(scene, index));

    const allImports = new Set<string>();
    const importNames = new Map<string, string>();

    spec.scenes.forEach((scene) => {
      (scene.blocks || []).forEach((block) => {
        const path = getComponentPath(block.type);
        const name = toComponentName(block.type);
        allImports.add(path);
        importNames.set(path, name);
      });
    });

    const importsCode = Array.from(allImports)
      .map((imp) => {
        const name = importNames.get(imp) || "VisualElements";
        return `import { ${name} } from "${imp}";`;
      })
      .join("\n");

    const scenesCode = parsedScenes
      .map((s) => {
        return `
    <SceneWrapper
      key="${s.sceneId}"
      startFrame={${s.startFrame}}
      durationInFrames={${s.durationFrames}}
      backgroundColor="${s.colors.background}"
    >
      ${s.blockElements}
    </SceneWrapper>
`;
      })
      .join("");

    const totalDurationFrames = parsedScenes.reduce(
      (acc, s) => Math.max(acc, s.startFrame + s.durationFrames),
      0
    );

    const fullCode = `"use client";

import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  useCurrentFrame,
  Audio,
  staticFile,
} from "remotion";

${importsCode}

interface SceneWrapperProps {
  startFrame: number;
  durationInFrames: number;
  backgroundColor?: string;
  children?: React.ReactNode;
}

const SceneWrapper: React.FC<SceneWrapperProps> = ({
  startFrame,
  durationInFrames,
  backgroundColor = "#0a0a0f",
  children,
}) => {
  const frame = useCurrentFrame();

  const entryProgress = interpolate(
    frame,
    [startFrame, startFrame + 30],
    [0, 1],
    { extrapolateRight: "clamp" }
  );

  const exitProgress = interpolate(
    frame,
    [startFrame + durationInFrames - 30, startFrame + durationInFrames],
    [1, 0],
    { extrapolateRight: "clamp" }
  );

  const opacity = Math.min(entryProgress, exitProgress);

  return (
    <Sequence from={startFrame} durationInFrames={durationInFrames}>
      <AbsoluteFill style={{ backgroundColor, opacity }}>
        {children}
      </AbsoluteFill>
    </Sequence>
  );
};

interface VideoProps {
  audioFile?: string;
}

export const StitchedVideo: React.FC<VideoProps> = ({ audioFile }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0f" }}>
      {audioFile && <Audio src={staticFile(audioFile)} />}
      {scenesCode}
    </AbsoluteFill>
  );
};

export default StitchedVideo;
`;

    const totalDuration = Math.round(totalDurationFrames / 30);

    // Save to GeneratedVideo.tsx
    const outputPath = path.join(process.cwd(), "app", "preview", "GeneratedVideo.tsx");
    fs.writeFileSync(outputPath, fullCode);

    return NextResponse.json({
      success: true,
      code: fullCode,
      scenes: parsedScenes.map((s) => ({
        sceneId: s.sceneId,
        startFrame: s.startFrame,
        durationFrames: s.durationFrames,
      })),
      totalDuration,
      totalFrames: totalDurationFrames,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Error in stitch-scenes:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}