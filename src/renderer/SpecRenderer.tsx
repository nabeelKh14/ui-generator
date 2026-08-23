"use client";

import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  useCurrentFrame,
} from "remotion";
import type { CinematicInfographicSpec, ScenePlan, LayerBlock } from "@/schemas/cinematicInfographicSchema";
import { getStylePreset, type StylePreset } from "@/presets/visualStylePresets";

import { SparklineChart } from "@/components/charts/SparklineChart";
import { BarChart } from "@/components/charts/BarChart";
import { EditorialNews } from "@/components/typography/EditorialNews";
import { KineticTypography } from "@/components/typography/KineticTypography";
import { QuotePull } from "@/components/typography/QuotePull";
import { BentoGrid } from "@/components/layouts/BentoGrid";
import { TimelineSequence } from "@/components/diagrams/TimelineSequence";
import { CounterNumber } from "@/components/stats/CounterNumber";
import { DataCard } from "@/components/stats/DataCard";

interface SpecRendererProps {
  spec: CinematicInfographicSpec;
}

const BRAND_COLORS = {
  background: "#080808",
  surface: "#0e0e0e",
  card: "#111111",
  accentRed: "#E3120B",
  accentBlue: "#0033FF",
  dataGreen: "#4DFF6E",
  dataRed: "#FF4D4D",
  textPrimary: "#F0EDE6",
  textSecondary: "#555555",
  textMuted: "#333333",
};

const Scene: React.FC<{
  start: number;
  duration: number;
  transitionDuration?: number;
  children: React.ReactNode;
  backgroundColor?: string;
}> = ({ start, duration, transitionDuration = 15, children, backgroundColor = BRAND_COLORS.background }) => {
  const frame = useCurrentFrame();
  const fps = 30;
  const startFrame = start * fps;
  const endFrame = startFrame + duration * fps;

  const opacity = interpolate(
    frame,
    [
      startFrame,
      startFrame + transitionDuration,
      endFrame - transitionDuration,
      endFrame,
    ],
    [0, 1, 1, 0],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        backgroundColor,
        opacity,
      }}
    >
      {children}
    </div>
  );
};

interface BlockRendererProps {
  block: LayerBlock;
  stylePreset: StylePreset;
  sceneStartTime: number;
}

const BlockRenderer: React.FC<BlockRendererProps> = ({
  block,
  stylePreset,
  sceneStartTime,
}) => {
  const fps = 30;
  const blockStartFrame = sceneStartTime * fps + ((block as any).startTime || 0);

  const blockContent = (block as any).text_content || (block as any).data_binding || "";

  switch (block.type) {
    case "chart_sparkline":
      const sparklineData = blockContent.split(",").map((n: string) => Number(n)).filter((n: number) => !isNaN(n));
      return (
        <SparklineChart
          data={sparklineData.length > 0 ? sparklineData : [10, 20, 15, 25, 22, 30]}
          color={stylePreset.palette.accents[0]}
          startFrame={blockStartFrame}
        />
      );

    case "chart_bar":
      const barData = blockContent.split(",").map((n: string) => Number(n)).filter((n: number) => !isNaN(n));
      return (
        <BarChart
          data={barData.length > 0 ? barData : [45, 72, 58, 89, 65]}
          labels={[]}
          startFrame={blockStartFrame}
        />
      );

    case "editorial_news":
      const [headline, subheadline = "", byline = ""] = blockContent.split("|");
      return (
        <EditorialNews
          headline={headline || "Breaking News"}
          subheadline={subheadline}
          byline={byline}
          accentColor={stylePreset.palette.accents[0]}
          startFrame={blockStartFrame}
        />
      );

    case "kinetic_typography":
      return (
        <KineticTypography
          text={blockContent || "Kinetic Typography"}
          animationType="stagger"
          highlightWords={[]}
          highlightColor={stylePreset.palette.accents[0]}
          startFrame={blockStartFrame}
        />
      );

    case "quote_pull":
      const [quote, attribution = ""] = blockContent.split("|");
      return (
        <QuotePull
          quote={quote || "Quote text here"}
          attribution={attribution}
          accentColor={stylePreset.palette.accents[0]}
          startFrame={blockStartFrame}
        />
      );

    case "bento_grid":
      return (
        <BentoGrid
          cells={[
            {
              id: "1",
              content: <span style={{ color: "#F0EDE6" }}>Cell 1</span>,
              size: "1x1",
            },
            {
              id: "2",
              content: <span style={{ color: "#F0EDE6" }}>Cell 2</span>,
              size: "2x1",
            },
            {
              id: "3",
              content: <span style={{ color: "#F0EDE6" }}>Cell 3</span>,
              size: "1x1",
            },
          ]}
          startFrame={blockStartFrame}
        />
      );

    case "timeline_sequence":
      return (
        <TimelineSequence
          events={[
            { id: "1", date: "Jan 2024", title: "Event 1" },
            { id: "2", date: "Mar 2024", title: "Event 2" },
            { id: "3", date: "Jun 2024", title: "Event 3" },
          ]}
          nodeColor={stylePreset.palette.accents[0]}
          startFrame={blockStartFrame}
        />
      );

    case "counter_number":
      const numValue = parseFloat(blockContent) || 196;
      return (
        <CounterNumber
          value={numValue}
          prefix="$"
          suffix="B"
          startFrame={blockStartFrame}
        />
      );

    case "data_card":
      const [cardValue, cardLabel = "Metric"] = blockContent.split("|");
      return (
        <DataCard
          value={cardValue || "42"}
          label={cardLabel}
          trend="up"
          trendValue="+12%"
          sparklineData={[10, 15, 12, 18, 16, 22, 20, 25]}
          accentColor={stylePreset.palette.accents[0]}
          startFrame={blockStartFrame}
        />
      );

    default:
      return (
        <div
          style={{
            color: BRAND_COLORS.textPrimary,
            fontSize: 24,
            padding: 40,
          }}
        >
          {blockContent || `Block: ${block.type}`}
        </div>
      );
  }
};

const SceneContent: React.FC<{
  scene: ScenePlan;
  stylePreset: StylePreset;
}> = ({ scene, stylePreset }) => {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 60,
      }}
    >
      {scene.blocks.map((block) => (
        <BlockRenderer
          key={block.block_id}
          block={block}
          stylePreset={stylePreset}
          sceneStartTime={scene.start_time}
        />
      ))}

      {(!scene.blocks || scene.blocks.length === 0) && (
        <div
          style={{
            color: BRAND_COLORS.textPrimary,
            fontSize: 32,
            textAlign: "center",
            maxWidth: 800,
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 16 }}>
            {scene.purpose}
          </div>
          {scene.on_screen_text && (
            <div style={{ color: BRAND_COLORS.textSecondary, fontSize: 20 }}>
              {scene.on_screen_text}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const SpecRenderer: React.FC<SpecRendererProps> = ({ spec }) => {
  const stylePreset = getStylePreset(spec.metadata?.brand_style_preset || "dark_premium_data");

  const backgroundColor =
    (spec.metadata as any)?.color_system?.background ||
    stylePreset.palette.background ||
    BRAND_COLORS.background;

  return (
    <AbsoluteFill style={{ backgroundColor }}>
      {spec.scenes.map((scene) => {
        const fps = 30;
        const startFrame = scene.start_time * fps;
        const durationFrames = scene.duration * fps;

        return (
          <Sequence key={scene.scene_id} from={startFrame} durationInFrames={durationFrames}>
            <Scene
              start={0}
              duration={scene.duration}
              backgroundColor={backgroundColor}
            >
              <SceneContent scene={scene} stylePreset={stylePreset} />
            </Scene>
          </Sequence>
        );
      })}

      {(!spec.scenes || spec.scenes.length === 0) && (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: BRAND_COLORS.textPrimary,
            fontSize: 48,
            fontFamily: "'Syne', sans-serif",
          }}
        >
          {spec.metadata?.title || "No Scenes Defined"}
        </div>
      )}
    </AbsoluteFill>
  );
};

export default SpecRenderer;
