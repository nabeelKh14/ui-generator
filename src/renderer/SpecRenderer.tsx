import React, { Suspense } from "react";
import { AbsoluteFill, Sequence, spring, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { CinematicInfographicProductionSpec, Scene, VisualBlock } from "../schemas/CinematicInfographicSpec";
import { VISUAL_COMPONENT_REGISTRY } from "../component-registry/visualCapabilityRegistry";
import { getStylePreset } from "../design-system/stylePresets";

// Component registry with actual implementations
const COMPONENT_IMPORTS: Record<string, React.FC<any>> = {
  // Typography
  "kinetic-headline": React.lazy(() => import("../components/typography/KineticHeadline")),
  "typewriter-segment": React.lazy(() => import("../components/typography/Typewriter")),
  "rotating-word-carousel": React.lazy(() => import("../components/typography/WordCarousel")),
  
  // Charts
  "line-chart": React.lazy(() => import("../components/charts/LineChart")),
  "area-chart": React.lazy(() => import("../components/charts/AreaChart")),
  "bar-chart": React.lazy(() => import("../components/charts/BarChart")),
  "dot-plot": React.lazy(() => import("../components/charts/DotPlot")),
  
  // Widgets
  "metric-card": React.lazy(() => import("../components/widgets/MetricCard")),
  "stat-burst": React.lazy(() => import("../components/widgets/StatBurst")),
  
  // UI/Chat
  "chat-interface": React.lazy(() => import("../components/ui/ChatInterface")),
  "dm-sequence": React.lazy(() => import("../components/ui/DMSequence")),
  
  // Diagrams
  "timeline": React.lazy(() => import("../components/diagrams/Timeline")),
  "process-flow": React.lazy(() => import("../components/diagrams/ProcessFlow")),
  "comparison-table": React.lazy(() => import("../components/diagrams/ComparisonTable")),
  "intelligence-network": React.lazy(() => import("../components/network/IntelligenceNetwork")),
  
  // Shapes
  "animated-shape": React.lazy(() => import("../components/shapes/AnimatedShape")),
  
  // Backgrounds
  "gradient-background": React.lazy(() => import("../components/backgrounds/GradientBackground")),
  "particle-background": React.lazy(() => import("../components/backgrounds/ParticleBackground")),
  
  // 3D
  "three-d-hero": React.lazy(() => import("../components/3d/HeroObject"))
};

interface SpecRendererProps {
  spec: CinematicInfographicProductionSpec;
}

export const SpecRenderer: React.FC<SpecRendererProps> = ({ spec }) => {
  const stylePreset = getStylePreset(spec.stylePreset);
  const { fps } = useVideoConfig();

  // Convert seconds to frames
  const toFrames = (seconds: number) => Math.round(seconds * fps);

  // Render individual visual block
  const renderBlock = (block: VisualBlock, sceneStart: number) => {
    const Component = COMPONENT_IMPORTS[block.component];
    const registryEntry = VISUAL_COMPONENT_REGISTRY[block.component];
    
    if (!Component) {
      console.warn(`Component ${block.component} not found, falling back`);
      return null;
    }

    const startFrame = toFrames(sceneStart + block.startTime);
    const durationFrames = toFrames(block.duration);

    return (
      <Sequence
        key={block.blockId}
        from={startFrame}
        durationInFrames={durationFrames}
        layout="none"
      >
        <Suspense fallback={null}>
          <Component
            {...block.content}
            data={block.data}
            choreography={block.choreography}
            renderDirectives={block.renderDirectives}
            stylePreset={stylePreset}
          />
        </Suspense>
      </Sequence>
    );
  };

  // Render individual scene
  const renderScene = (scene: Scene) => {
    const startFrame = toFrames(scene.startTime);
    const durationFrames = toFrames(scene.duration);

    return (
      <Sequence
        key={scene.sceneId}
        from={startFrame}
        durationInFrames={durationFrames}
        layout="none"
      >
        <AbsoluteFill style={{ 
          backgroundColor: spec.metadata.colorSystem.background 
        }}>
          {scene.componentStack
            .sort((a, b) => a.renderDirectives.zIndex - b.renderDirectives.zIndex)
            .map(block => renderBlock(block, scene.startTime))}
        </AbsoluteFill>
      </Sequence>
    );
  };

  return (
    <AbsoluteFill style={{ 
      backgroundColor: spec.metadata.colorSystem.background 
    }}>
      {spec.scenes.map(scene => renderScene(scene))}
    </AbsoluteFill>
  );
};

// HOC for component animation timing
export function withTiming<P extends object>(
  Component: React.FC<P>,
  choreography: { entrance: string; active: string; exit: string }
) {
  return function TimedComponent(props: P & { startTime?: number; duration?: number }) {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const duration = props.duration || 5 * fps;
    const startTime = props.startTime || 0;
    
    const relativeFrame = frame - startTime;
    
    // Spring-based entrance animation
    const entranceProgress = spring({
      frame: relativeFrame,
      fps,
      config: {
        damping: 20,
        stiffness: 100,
        mass: 1
      },
      durationInFrames: 30
    });

    // Exit animation
    const exitStart = duration - 15;
    const exitProgress = relativeFrame >= exitStart 
      ? interpolate(relativeFrame, [exitStart, duration], [1, 0], { extrapolateRight: "clamp" })
      : 1;

    const opacity = entranceProgress * exitProgress;
    const scale = 0.8 + (entranceProgress * 0.2);

    return (
      <div style={{ opacity, transform: `scale(${scale})` }}>
        <Component {...props} />
      </div>
    );
  };
}

export default SpecRenderer;
