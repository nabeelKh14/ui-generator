import { parseScriptVisuals } from './ScriptVisuals';
import { getStylePreset, selectOptimalComponent, recommendTransition, InformationType, type StylePreset } from './presets/visualStylePresets';
import type { CinematicInfographicSpec } from './schemas/cinematicInfographicSchema';

type CinematicInfographicProductionSpec = CinematicInfographicSpec;

const getComponentForType = (type: string) => {
  const componentMap: Record<string, string> = {
    comparison: 'SideBySide',
    timeline: 'Timeline',
    process: 'ProcessFlow',
    metric: 'MetricCard',
    geographic: 'Map',
    list: 'BulletPoints',
    hierarchy: 'OrgChart',
    quote: 'QuoteCard',
    code: 'CodeBlock',
    definition: 'DefinitionList',
    custom: 'CustomVisual'
  };
  return componentMap[type] || 'CustomVisual';
};

/**
 * Legacy script parser for backward compatibility
 */
export const processFullScript = (script: string) => {
  if (!script || typeof script !== 'string' || !script.trim()) {
    return { visuals: [], totalEstimatedDuration: 0 };
  }

  const lines = script.split('\n');
  const visuals = parseScriptVisuals(script);
  
  // Estimate timing based on word count and visual placement
  const wordsPerSecond = 2.5; // Average speaking rate
  
  const processedVisuals = visuals.map((visual) => {
    // Calculate words before this visual
    const wordsBefore = lines.slice(0, visual.line).join(' ').split(/\s+/).length;
    const estimatedTime = wordsBefore / wordsPerSecond;
    
    // Estimate duration based on visual type
    let duration = 5; // default
    switch (visual.type) {
      case 'montage': duration = 8; break;
      case 'titleCard': duration = 6; break;
      case 'patternInterrupt': duration = 4; break;
      case 'splitScreen': duration = 15; break;
      case 'timeline': duration = 25; break;
      case 'bulletPoints': duration = 20; break;
      case 'finalScreen': duration = 10; break;
    }
    
    return {
      ...visual,
      estimatedStartTime: Math.round(estimatedTime),
      estimatedDuration: duration,
      component: getComponentForType(visual.type)
    };
  });
  
  return {
    visuals: processedVisuals,
    totalEstimatedDuration: processedVisuals.length > 0 
      ? Math.max(...processedVisuals.map(v => v.estimatedStartTime + v.estimatedDuration))
      : 0
  };
};

/**
 * NEW: Convert legacy script format to Cinematic Infographic Production Spec
 */
export const convertToProductionSpec = (
  script: string, 
  options: {
    title?: string;
    stylePreset?: string;
    aspectRatio?: string;
  } = {}
): CinematicInfographicProductionSpec => {
  const processed = processFullScript(script);
  const stylePreset = getStylePreset(options.stylePreset || 'data-documentary');
  
  const scenes = processed.visuals.map((visual, index) => {
    const infoType = visual.type as InformationType;
    const component = selectOptimalComponent(infoType, 5, visual.estimatedDuration);
    const transitions = recommendTransition(index, processed.visuals.length);
    
    return {
      sceneId: `scene_${index.toString().padStart(3, '0')}`,
      startTime: visual.estimatedStartTime,
      endTime: visual.estimatedStartTime + visual.estimatedDuration,
      duration: visual.estimatedDuration,
      purpose: visual.content.text || visual.raw,
      emotionalFunction: "informative",
      informationPriority: 5,
      narrationText: typeof visual.content.text === 'string' ? visual.content.text : visual.content.text?.[0],
      onScreenText: {
        headline: typeof visual.content.text === 'string' ? visual.content.text?.substring(0, 50) : visual.content.text?.[0]?.substring(0, 50),
        body: typeof visual.content.text === 'string' ? visual.content.text : visual.content.text?.[0]
      },
      visualSummary: visual.raw,
      transitionIn: transitions.in,
      transitionOut: transitions.out,
      cameraLanguage: "static",
      motionLanguage: "gentle_spring",
      componentStack: [
        {
          blockId: `${visual.type}_${index}`,
          type: infoType,
          component,
          componentReasoning: `Auto-selected for ${visual.type} visual`,
          startTime: 0,
          endTime: visual.estimatedDuration,
          duration: visual.estimatedDuration,
          choreography: {
            entrance: "fade",
            active: "static",
            exit: "fade",
            emphasisTiming: []
          },
          renderDirectives: {
            zIndex: 5,
            safeMargins: true,
            motionBlur: false,
            springProfile: "gentle_spring",
            easing: "easeOutCubic",
            reducedMotionFallback: true,
            performanceRisk: 1
          },
          content: {
            primary: visual.content.text || visual.raw
          }
        }
      ],
      successCriteria: ["Information is clearly communicated"]
    };
  });

return {
    specVersion: "1.0.0",
    generatedAt: new Date().toISOString(),
    generator: "Legacy Script Converter",
    metadata: {
      title: options.title || "Generated Video",
      objective: "Explain content from script",
      audience: "General",
      tone: "authoritative_professional",
      pacing_profile: "editorial_balanced",
      aspect_ratio: (options.aspectRatio as "16:9" | "9:16" | "1:1") || "16:9" as const,
      duration_target: processed.totalEstimatedDuration,
      visual_density: 5,
      complexity_score: 5,
      brand_style_preset: options.stylePreset || 'data-documentary',
      narration_strategy: "continuous",
      sound_design_strategy: "minimal",
      color_system: stylePreset.palette as any,
      typography_system: (stylePreset.typography as any) || "editorial_sans"
    },
    storyStructure: {
      hook: scenes[0]?.onScreenText.headline || "",
      context: "",
      problem: "",
      explanation: "",
      evidence: "",
      takeaway: scenes[scenes.length - 1]?.onScreenText.headline || ""
    },
    scenes: scenes as any,
    qualityGates: {
      readabilityScore: 7,
      informationDensityScore: 6,
    }
  } as any;
};

const mapVisualTypeToInformationType = (type: string): InformationType => {
  const mapping: Record<string, InformationType> = {
    titleCard: "emotional_emphasis",
    patternInterrupt: "emotional_emphasis",
    montage: "sequence",
    splitScreen: "comparison",
    timeline: "timeline",
    bulletPoints: "sequence",
    callout: "statistic",
    finalScreen: "emotional_emphasis"
  };
  return mapping[type] || "abstract_concept";
};

const escapeForJSX = (str: string | string[] | undefined): string => {
  if (!str) return '';
  const text = Array.isArray(str) ? str[0] : str;
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
};

/**
 * Generate Remotion code skeleton from a script
 */
export const generateRemotionCode = (script: string, audioFile?: string) => {
  const processed = processFullScript(script);
  
  let code = `"use client";
import React from 'react';
import { AbsoluteFill, Audio } from 'remotion';
import {
  Scene,
  Montage,
  TitleCard,
  PatternInterrupt,
  SplitScreen,
  Timeline,
  BulletPoints,
  FinalScreen,
  BRAND_COLORS
} from './ScriptVisuals';

export const GeneratedVideo: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: BRAND_COLORS.dark.background}}>
      ${audioFile ? `<Audio src="${audioFile}" />` : ''}
      
`;

processed.visuals.forEach((visual) => {
    const escapedRaw = escapeForJSX(visual.raw);
    const escapedText = escapeForJSX(visual.content.text);
    
    code += `      {/* ${escapedRaw} */}\n`;
    code += `      <Scene start={${visual.estimatedStartTime}} duration={${visual.estimatedDuration}}>\n`;
    
    switch (visual.type) {
      case 'montage':
        code += `        <Montage images={[]} start={${visual.estimatedStartTime}} duration=${visual.estimatedDuration}} />\n`;
        break;
      case 'titleCard':
        code += `        <TitleCard title="${escapedText}" start={${visual.estimatedStartTime}} duration={${visual.estimatedDuration}} />\n`;
        break;
      case 'patternInterrupt':
        code += `        <PatternInterrupt text="${escapedText}" start={${visual.estimatedStartTime}} />\n`;
        break;
      case 'bulletPoints':
        code += `        <BulletPoints start={${visual.estimatedStartTime}} points={[]} />\n`;
        break;
      case 'finalScreen':
        code += `        <FinalScreen start={${visual.estimatedStartTime}} duration=${visual.estimatedDuration} />\n`;
        break;
      default:
        code += `        {/* Custom visual: ${escapedRaw} */}\n`;
    }
    
    code += `      </Scene>\n\n`;
  });

  code += `    </AbsoluteFill>
  );
};

export default GeneratedVideo;
`;

  return code;
};

/**
 * NEW: Generate Remotion code from Production Spec
 */
export const generateRemotionCodeFromSpec = (spec: CinematicInfographicProductionSpec) => {
  const code = `"use client";
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { SpecRenderer } from '../../src/renderer/SpecRenderer';

export const GeneratedVideo: React.FC = () => {
  const spec = ${JSON.stringify(spec, null, 2)};
  
  return (
    <AbsoluteFill>
      <SpecRenderer spec={spec} />
    </AbsoluteFill>
  );
};

export default GeneratedVideo;
`;

  return code;
};
