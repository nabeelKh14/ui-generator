import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// ============================================================
// EXPANDED INTERFACES (Phases 5 & 6)
// ============================================================

interface AnimationHint {
  entry: 'fade_in' | 'scale_up' | 'draw_path' | 'count_up' | 'stagger' | 'pop' | 'typewriter' | 'scramble' | 'glitch' | 'explode' | 'wave' | 'rise' | 'cascade';
  accent: 'glow' | 'shake' | 'pulse' | 'glitch' | 'none';
  intensity: 'low' | 'medium' | 'high';
  // NEW (Phase 5):
  easing: 'easeOut' | 'easeInOut' | 'easeIn' | 'spring' | 'elastic' | 'bounce';
  staggerMs: number;
  durationMs: number;
  triggerFrame: number;
  loop: boolean;
  parallax?: {
    depth: number;
    mouseInfluence: boolean;
  };
}

interface TimingSpec {
  startFrame: number;
  endFrame: number;
  durationFrames: number;
  transitionIn: 'fade' | 'slide' | 'dissolve' | 'wipe' | 'none';
  transitionOut: 'fade' | 'slide' | 'dissolve' | 'wipe' | 'none';
}

interface LowerThirdSpec {
  show: boolean;
  position: 'left' | 'right' | 'center';
  content: string;
  style: 'minimal' | 'box' | 'overlay' | 'news_ticker';
  timestamp?: string;
}

interface CaptionSpec {
  show: boolean;
  source: 'transcript' | 'custom';
  position: 'bottom' | 'top';
  style: 'box' | 'overlay' | ' Karaoke' | 'none';
  maxLines: number;
}

interface BrandingSpec {
  showWatermark: boolean;
  watermarkPosition: 'corner';
  showLowerThird: boolean;
  showProgressBar: boolean;
  showEndCard: boolean;
}

interface EntityData {
  labels?: string[];
  values?: number[];
  title?: string;
  subtitle?: string;
  icon?: string;
  color?: string;
  format?: string;
}

interface PerformanceHint {
  cost: 'low' | 'medium' | 'high';
  gpuIntensive: boolean;
  layerCount: number;
  suggestsLazyLoad: boolean;
}

interface HeadlineSpec {
  word: string;
  animationType: 'stagger' | 'explode' | 'wave' | 'glitch' | 'typewriter' | 'scramble' | 'collapse' | 'rise';
  direction: 'center' | 'inward' | 'outward' | 'random' | 'left' | 'right';
  staggerMs: number;
  distortionEffect: 'wave' | 'glitch' | 'random' | 'none';
  durationMs: number;
  highlightWords?: string[];
  highlightColor?: string;
  fontSize: number;
  fontWeight: number;
  color: string;
}

interface BackgroundSpec {
  type: 'aurora' | 'gradient' | 'particles' | 'noise' | 'silk' | 'mesh' | 'line_waves' | 'magic_rings' | 'grainient' | 'none';
  composable: boolean;
  props: {
    color1?: string;
    color2?: string;
    color3?: string;
    speed?: number;
    density?: number;
    particleCount?: number;
    opacity?: number;
    rotation?: number;
    warpIntensity?: number;
    brightness?: number;
  };
  performanceHint: PerformanceHint;
}

interface ComponentSpec {
  entityId: string;
  componentType: string;
  displayName: string;
  props: {
    data?: EntityData;
    labels?: string[];
    values?: number[];
    title?: string;
    subtitle?: string;
    colorScheme?: string[];
    entryAnimation?: string;
    entryDuration?: number;
    entryDelay?: number;
    easing?: string;
    letterBehavior?: {
      staggerMs?: number;
      distortion?: 'wave' | 'glitch' | 'random' | 'none';
      motionPath?: 'fly_in' | 'typewriter' | 'scramble' | 'none';
      perLetterDelay?: boolean;
    };
    color?: string;
    backgroundColor?: string;
    fontSize?: number;
    weight?: number;
    styleTreatment?: string;
    placement?: 'left_side' | 'right_side' | 'center' | 'inset' | 'corner' | 'background';
    zIndex?: number;
    children?: ComponentSpec[];
  };
  headlineSpec?: HeadlineSpec;
  backgroundSpec?: BackgroundSpec;
  performanceHint: PerformanceHint;
  renderMethod: string;
  assetGenerationMethod: '2d_svg' | 'svg_animation' | 'custom_svg' | 'data_driven_render';
  notes: string;
}

interface VisualEntity {
  id: string;
  source: 'detected' | 'synthesized';
  type: 'chart' | 'stat' | 'map' | 'timeline' | 'comparison' | 'process' | 'globe' | 'icon_cluster' | 'typography' | 'abstract_shape' | 'branding' | 'lower_third' | 'caption' | 'background';
  visual_entity: string;
  infoType: string;
  narrative_context: string;
  synthesis_reason: string;
  renderMethod: string;
  animation_hint: AnimationHint;
  priority: 'primary' | 'supporting' | 'background';
  placement: 'left_side' | 'right_side' | 'center' | 'inset' | 'corner' | 'background';
  styleTreatment: string;
  data?: EntityData;
  assetGenerationMethod: '2d_svg' | 'svg_animation' | 'custom_svg' | 'data_driven_render';
  suggestedDuration: number;
  componentSpec: ComponentSpec;
  performanceHint: PerformanceHint;
  targetBeats: number[];
  complexity: 'simple' | 'moderate' | 'complex';
  minScreenTime: number;
  timing?: TimingSpec;
  lowerThirdSpec?: LowerThirdSpec;
  captionSpec?: CaptionSpec;
  brandingSpec?: BrandingSpec;
}

interface PerBeatAnalysis {
  beatIndex: number;
  narrativeJob: 'hook' | 'evidence' | 'comparison' | 'mechanism' | 'takeaway' | 'transition' | 'context';
  emotionalTone: 'urgent' | 'curious' | 'contemplative' | 'confident' | 'neutral';
  dataAvailability: 'hard_numbers' | 'estimates' | 'qualitative' | 'none';
  tension: 'low' | 'medium' | 'high';
  silenceOpportunity: boolean;
  suggestedVisualType?: string;
}

interface EmotionalArcPoint {
  beat: number;
  tone: string;
  transition?: string;
  intensity?: number;
}

interface PacingZone {
  start: number;
  end: number;
  label: string;
}

interface PacingProfile {
  peakZones?: PacingZone[];
  restZones?: PacingZone[];
  averagePace?: string;
}

interface HardClaimItem {
  claim: string;
  beat?: number;
  confidence?: number;
  needsVisual?: boolean;
}

interface Analysis {
  emotionalArc?: EmotionalArcPoint[];
  pacingProfile?: PacingProfile;
  perBeatAnalysis?: PerBeatAnalysis[];
  hardClaims?: HardClaimItem[];
  keyConcepts?: string[];
  technicalDepthScore?: number;
  visualOpportunityScore?: number;
  complexityScore?: number;
  infoTypeDistribution?: Record<string, number>;
  estimatedDuration?: number;
  narrativeBeats?: PerBeatAnalysis[];
  [key: string]: unknown;
}

// ============================================================
// CHART COMPONENT MAPPING (Phase 1)
// ============================================================

const CHART_COMPONENT_MAPPING = `
| Data Pattern | Use Chart | Animation | When to Use |
|---|---|---|---|
| rise_then_crash | cliff_chart | draw_path + stroke-dashoffset | Peak to fall, boom to bust |
| gap_comparison | divergence_chart | draw_path + fill | Two diverging trends |
| forecast_race | race_chart | multiple curves + TODAY marker | Projections over time |
| cumulative_change | waterfall_chart | scaleY from bottom | Building to total |
| proportional_scale | proportional_bars | scaleX from left | Contrast large vs small |
| forecast_vs_actual | forecast_comparison | dashed = forecast, solid = actual | Projection accuracy |
| percentage_ratio | half_circle_gauge | stroke-dashoffset arc | Single metric % |
| single_metric | donut_ring | circular fill | Donut with counter |
| grid_percentage | waffle_grid | staggered cell reveal | 10x10 cells |
| network_flow | network_graph | bezier paths + nodes | Hub and spoke |
| multi_stage_flow | sankey_flow | curved paths between stages | Stage transitions |
| timeline_sequence | countdown_timeline | vertical draw | Dates/events |
| proportional_circles | bubble_chart | scale + fade | Sized by value |
| cascade_failure | domino_chain | sequential cascade | Chain reactions |
| stacked_metrics | data_monument | stagger in | Key findings |
| ghost_context | ghost_watermark | fade in | Historical parallel |
| split_reveal | split_curtain | curtain slide | Two-part story |
| forecast_to_reality | geological_layers | horizontal bands | Layers of estimate |
| trend_line | sparkline_chart | draw_path | Compact trend |
| area_trend | area_chart | fill + draw | Volume under trend |
| simple_bars | bar_chart | growY animation | Basic comparison |
`;

// ============================================================
// ENHANCED SYNTHESIS RULES (Phase 4)
// ============================================================

const ENHANCED_SYNTHESIS_RULES = `
## COMPONENT SELECTION MATRIX
${CHART_COMPONENT_MAPPING}

## NARRATIVE JOB RULES
| Narrative Context | Component | HeadlineSpec | BackgroundSpec |
|---|---|---|---|
| narrativeJob=hook + emotionalTone=urgent | KineticTypography | animationType: "glitch", distortionEffect: "glitch", high fontSize | aurora or noise |
| narrativeJob=hook + emotionalTone=curious | StatBurst or KineticHeadline | if typography: animationType: "stagger" | gradient |
| narrativeJob=evidence + dataAvailability=hard_numbers | cliff_chart, waterfall_chart, data_monument | n/a | gradient subtle |
| narrativeJob=evidence + dataAvailability=estimates | donut_ring, half_circle_gauge | n/a | gradient |
| narrativeJob=comparison | proportional_bars, bento_grid, forecast_comparison | n/a | mesh |
| narrativeJob=mechanism | countdown_timeline, network_graph, domino_chain | n/a | none or subtle gradient |
| narrativeJob=takeaway | quote_pull, data_monument, counter_number | animationType: "scale_up", stagger | silk |
| infoType=geographic | globe_element, map_element | n/a | none |
| infoType=statistic | stat_burst, counter_number, waffle_grid | n/a | gradient |
| tension=high | increase animation_hint.intensity to high, use pop or draw_path entry | n/a | n/a |
| silenceOpportunity | use suggestedVisualType | n/a | low-intensity background |
| no strong signal | KineticHeadline (safe default) | animationType: "stagger", direction: "center" | gradient |

## ANIMATION BY EMOTIONAL TONE
| emotionalTone | Entry Animation | Easing | Duration |
|---|---|---|---|
| urgent | glitch, pop, shake | spring, elastic | 400-600ms |
| curious | stagger, fade_in | easeOut | 800-1200ms |
| contemplative | scale_up, rise | easeInOut | 1200-1600ms |
| confident | draw_path, typewriter | easeOut | 600-800ms |
| neutral | fade_in | easeInOut | 800ms |

## YOUTUBE PLATFORM CONVENTIONS
| Moment | Use | Notes |
|---|---|---|
| Video start (0-5s) | High energy entrance, brand element | Hook immediately |
| Key data point | data_monument + lowerThirdSpec | Big numbers, center |
| Comparison | proportional_bars + labels | Clear visual hierarchy |
| Scene transition | fade + subtle accent | Smooth flow |
| Video end | branding CTA | Subscribe call-to-action |
| Always visible | progress_bar + watermark | Professional polish |
`;

// ============================================================
// PERFORMANCE RULES
// ============================================================

const PERFORMANCE_COMPOSABILITY_RULES = `
COMPOSABILITY RULES:
1. Every visual entity must produce a COMPLETE, EDITABLE component spec — not a description
2. Props must be JSON-serializable (no inline functions)
3. Background layers must set pointerEvents: none in final implementation
4. Prefer SVG-based animations over canvas/WebGL unless complexity demands it
5. Particle count cap: 200 for web preview, 500 for Remotion rendering
6. Max 3 animated z-layers per scene; warn if exceeded
7. Remotion-first for video output: use useCurrentFrame + interpolate
8. Framer-motion for web preview only (isWebPreview flag in props)
9. Memo hints: warn if component spec lacks useMemo suggestions for derived values

PERFORMANCE RULES:
- Max 1 zIndex: 0 background per scene
- Max 3 total animated layers per scene
- Particle cap: 200 web / 500 Remotion
- Warn if combining aurora + particles + noise in same scene
- Avoid GPU-intensive (line_waves, magic_rings) + particles together
`;

// ============================================================
// MAIN HANDLER
// ============================================================

export async function POST(req: Request) {
  try {
    const { script, analysis } = await req.json() as { script: string; analysis?: Analysis };

    if (!script) {
      return NextResponse.json({ error: 'Script is required' }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'API key is missing' }, { status: 500 });
    }

    const estimatedDuration = analysis?.estimatedDuration ?? 180;
    const beats = analysis?.perBeatAnalysis || [];
    const minVisualEntities = Math.max(1, Math.ceil(estimatedDuration / 8));
    const minPrimaryEntities = beats.reduce((sum, beat) => {
      let base = 1;
      if (beat.narrativeJob === 'comparison' || beat.narrativeJob === 'evidence') base = 2;
      if (beat.dataAvailability === 'hard_numbers') base += 1;
      return sum + base;
    }, 0);

    const emotionalArc = analysis?.emotionalArc || [];
    const hardClaims = analysis?.hardClaims || [];
    const keyConcepts = analysis?.keyConcepts || [];
    const peakZones = analysis?.pacingProfile?.peakZones || [];
    const restZones = analysis?.pacingProfile?.restZones || [];
    const narrativeBeats = analysis?.narrativeBeats || [];

    const userPrompt = `
You are the Visual Synthesis Agent for YouTube-quality videos. For each visual entity you produce, you MUST generate a complete, composable React component spec — not a description. Think in terms of editable props, animation parameters, and performance budgets.

## Script Analysis Context (from Refactored Script Analyzer)
${JSON.stringify(analysis || {}, null, 2)}

## Script
${script}

---

## PHASE 1: DETECT explicit visual references
Scan for explicit script references:
- Photos, screenshots, illustrations
- "as you can see", "this chart shows", "the image illustrates"
- Products, people, places, documents explicitly mentioned
- Globe, map, chart, graph, icon, logo, flag

Mark each as: source: "detected"
Mark synthesis_reason: "explicit reference in script"

---

## PHASE 2: SYNTHESIZE for narrative gaps
Use ${ENHANCED_SYNTHESIS_RULES}

Use analysis.perBeatAnalysis to guide synthesis:
- For narrativeJob=hook + high tension → high intensity animations
- For narrativeJob=evidence with hard_numbers → charts from CHART_COMPONENT_MAPPING with draw_path
- For narrativeJob=comparison → proportional_bars, bento_grid
- For narrativeJob=mechanism → countdown_timeline, network_graph
- For narrativeJob=takeaway → data_monument, counter_number
- Use emotionalTone to select animation easing and duration

USE COMPLETE ANALYSIS CONTEXT:

### Emotional Arc → Animation Easing
- Arc shape "rising" → use energetic animations (spring, elastic)
- Arc shape "falling" → use contemplative animations (easeInOut)
- Arc shape "wave" → alternate high/low intensity
- Arc shape "mountain" → build to peak, then release

### Pacing Profile → Entity Distribution
- peakZones: Place primary entities with high-intensity animations in these time ranges
- restZones: Use simpler, lower-intensity animations (fade_in only)
- averagePace: fast → more entities per beat; slow → fewer, more detailed

### Hard Claims → Evidence Visuals
For each hard claim in analysis.hardClaims:
- Create entity with priority: "primary"
- Mark synthesis_reason: "evidence for hard claim: [claim text]"
- Set animation_hint to "draw_path" (proof reveal style)

### Key Concepts → Prioritized Placement
- analysis.keyConcepts should appear in primary placement with high intensity
- Ensure at least one entity per key concept

### Narrative Beats
- Use analysis.narrativeBeats to determine scene boundaries
- Each beat should have at least one primary entity

Mark each as: source: "synthesized"
Mark synthesis_reason with specific rationale from perBeatAnalysis

For each entity, ALSO determine:
- targetBeats: which narrative beat indices this entity serves (e.g., [0, 1] for beat 0-1)
- complexity: "simple" (1 component, 2-4s) | "moderate" (2-3 components, 4-6s) | "complex" (4+ components, 6-10s)
- minScreenTime: minimum seconds needed for the visual to land and be readable

All entities in the same beat should have their targetBeats include that beat index.
Entities serving comparison/evidence beats should have complexity: "complex" and higher minScreenTime.

---

## PHASE 3: COMPONENT SPEC GENERATION
For EACH entity, generate the full componentSpec object:

### CRITICAL: Use Chart Component Mapping
When synthesizing data visualizations, YOU MUST use the chart IDs from CHART_COMPONENT_MAPPING:
- cliff_chart, divergence_chart, race_chart, waterfall_chart
- proportional_bars, forecast_comparison, half_circle_gauge, donut_ring
- waffle_grid, network_graph, sankey_flow, countdown_timeline
- bubble_chart, domino_chain, data_monument, ghost_watermark
- split_curtain, geological_layers, sparkline_chart, area_chart, bar_chart

### AnimationHint (EXPANDED - Phase 5):
- entry: fade_in | scale_up | draw_path | count_up | stagger | pop | typewriter | scramble | glitch | explode | wave | rise | cascade
- accent: glow | shake | pulse | glitch | none
- intensity: low | medium | high
- easing: easeOut | easeInOut | easeIn | spring | elastic | bounce
- staggerMs: 40-120ms (editorial pacing)
- durationMs: 600-1600ms
- triggerFrame: when to start (0 = immediate)
- loop: for continuous animations (backgrounds)

### New Output Fields (Phase 6):
For EVERY entity, also generate:

#### timing (optional but recommended for video production):
{
  "startFrame": number,      // when appears
  "endFrame": number,       // when disappears  
  "durationFrames": number, // total frames
  "transitionIn": "fade" | "slide" | "dissolve" | "wipe" | "none",
  "transitionOut": "fade" | "slide" | "dissolve" | "wipe" | "none"
}

#### lowerThirdSpec (for YouTube polish):
{
  "show": boolean,
  "position": "left" | "right" | "center",
  "content": "metadata text",
  "style": "minimal" | "box" | "overlay" | "news_ticker",
  "timestamp": "optional"
}

#### captionSpec (for closed captions):
{
  "show": boolean,
  "source": "transcript" | "custom",
  "position": "bottom" | "top",
  "style": "box" | "overlay" | "karaoke" | "none",
  "maxLines": 2
}

#### brandingSpec (YouTube elements):
{
  "showWatermark": boolean,
  "watermarkPosition": "corner",
  "showLowerThird": boolean,
  "showProgressBar": boolean,
  "showEndCard": boolean
}

---

### HeadlineSpec (for typography type):
- word: each word in the headline
- animationType: stagger | explode | wave | glitch | typewriter | scramble | collapse | rise
- direction: center | inward | outward | random | left | right
- staggerMs: 40-120ms
- distortionEffect: wave | glitch | random | none
- durationMs: 600-1600ms
- highlightWords: words to emphasize
- highlightColor: hex color
- fontSize: 24-80px
- fontWeight: 400-900
- color: hex color

### BackgroundSpec (EXPANDED with new backgrounds):
| Background Type | When to use | Key Props |
|---|---|---|
| aurora | high-energy, abstract, hook | color1, color2, color3, speed |
| gradient | data-heavy, professional | color1, color2, opacity |
| particles | concept visualization | particleCount (cap 200), density, color |
| noise | glitch, tech, urgency | opacity, speed |
| silk | premium, contemplative | color1, color2, speed |
| mesh | comparison, complex data | colors[], opacity |
| line_waves | abstract, modern, tech | color1, color2, speed, warpIntensity |
| magic_rings | mystical, premium | color1, color2, opacity |
| grainient | film, vintage, texture | opacity, brightness |
| none | when background would compete | — |

### PerformanceHint:
- cost: low | medium | high
- gpuIntensive: boolean
- layerCount: 1-3 (warn if > 3)
- suggestsLazyLoad: boolean

---

${PERFORMANCE_COMPOSABILITY_RULES}

---

## MINIMUM COVERAGE RULE
- Minimum 1 entity per 8 seconds → minimum ${minVisualEntities} entities
- Dynamic allocation based on narrative complexity:
  - comparison/evidence beats: 2 entities
  - hard_numbers data: +1 entity
  - Minimum ${minPrimaryEntities} primary entities across all beats
- If explicit references insufficient, synthesize the difference

---

## OUTPUT SCHEMA (EXPANDED - Phase 6)
Return ONLY valid JSON:

{
  "success": true,
  "script": "...",
  "visualEntities": [
    {
      "id": "ve_01",
      "source": "detected" | "synthesized",
      "type": "chart" | "stat" | "map" | "timeline" | "comparison" | "process" | "globe" | "icon_cluster" | "typography" | "abstract_shape" | "branding" | "lower_third" | "caption" | "background",
      "visual_entity": "human readable name",
      "infoType": "statistic | comparison | sequence | trend | volume | geographic | hook | takeaway",
      "narrative_context": "which narrative moment/beat this visual serves",
      "synthesis_reason": "specific rationale from perBeatAnalysis or 'explicit reference in script'",
      "renderMethod": "component_id from CHART_COMPONENT_MAPPING",
      "animation_hint": {
        "entry": "fade_in | scale_up | draw_path | count_up | stagger | pop | typewriter | scramble | glitch | explode | wave | rise | cascade",
        "accent": "glow | shake | pulse | glitch | none",
        "intensity": "low | medium | high",
        "easing": "easeOut | easeInOut | easeIn | spring | elastic | bounce",
        "staggerMs": 40-120,
        "durationMs": 600-1600,
        "triggerFrame": 0,
        "loop": boolean,
        "parallax": { "depth": 0.5, "mouseInfluence": boolean }
      },
      "priority": "primary" | "supporting" | "background",
      "placement": "left_side | right_side | center | inset | corner | "background",
      "styleTreatment": "stylistic description",
      "data": { "labels": [], "values": [], "title": "", "subtitle": "", "icon": "", "color": "", "format": "" },
      "assetGenerationMethod": "2d_svg | svg_animation | custom_svg | data_driven_render",
      "suggestedDuration": number,
      "componentSpec": { ... },
      "performanceHint": { "cost": "low", "gpuIntensive": false, "layerCount": 1, "suggestsLazyLoad": false },
      "targetBeats": [0, 1],
      "complexity": "simple" | "moderate" | "complex",
      "minScreenTime": number,
      "timing": { "startFrame": 0, "endFrame": 180, "durationFrames": 180, "transitionIn": "fade", "transitionOut": "fade" },
      "lowerThirdSpec": { "show": false, "position": "left", "content": "", "style": "minimal" },
      "captionSpec": { "show": false, "source": "transcript", "position": "bottom", "style": "box", "maxLines": 2 },
      "brandingSpec": { "showWatermark": false, "watermarkPosition": "corner", "showLowerThird": false, "showProgressBar": false, "showEndCard": false }
    }
  ],
  "summary": {
    "totalEntities": number,
    "detectedCount": number,
    "synthesizedCount": number,
    "byType": {},
    "byPriority": { "primary": n, "supporting": n, "background": n },
    "estimatedSceneCoverage": "X%",
    "needsExternalImages": boolean,
    "performanceWarnings": []
  },
  "backgroundSpecs": []
}

Return ONLY valid JSON. No markdown formatting, no explanation outside the JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: userPrompt,
      config: {
        temperature: 0.2,
      },
    });

    let jsonStr = response.text || '{}';
    jsonStr = jsonStr.replace(/^```json\n?/, '').replace(/\n?```$/, '');

    let result: {
      success?: boolean;
      script?: string;
      visualEntities?: VisualEntity[];
      summary?: Record<string, unknown>;
      backgroundSpecs?: BackgroundSpec[];
    };

    try {
      result = JSON.parse(jsonStr);
    } catch (e) {
      result = {
        success: false,
        visualEntities: [],
        summary: {
          totalEntities: 0,
          detectedCount: 0,
          synthesizedCount: 0,
          byType: {},
          byPriority: {},
          estimatedSceneCoverage: '0%',
          needsExternalImages: false,
          performanceWarnings: ['JSON parse failed, returning empty result'],
        },
        backgroundSpecs: [],
      };
    }

    const visualEntities = result.visualEntities || [];
    const summary = result.summary || {};
    const backgroundSpecs = result.backgroundSpecs || [];

    const detectedCount = visualEntities.filter((v: VisualEntity) => v.source === 'detected').length;
    const synthesizedCount = visualEntities.filter((v: VisualEntity) => v.source === 'synthesized').length;

    const performanceWarnings: string[] = [];
    let maxLayerCount = 0;
    let backgroundCount = 0;

    for (const entity of visualEntities) {
      if (entity.performanceHint?.layerCount > maxLayerCount) {
        maxLayerCount = entity.performanceHint.layerCount;
      }
      if (entity.placement === 'background' || entity.priority === 'background') {
        backgroundCount++;
      }
    }

    if (maxLayerCount > 3) {
      performanceWarnings.push(`Warning: Scene has ${maxLayerCount} animated layers (max recommended: 3)`);
    }
    if (backgroundCount > 1) {
      performanceWarnings.push(`Warning: ${backgroundCount} background layers detected (max recommended: 1)`);
    }

    const enrichedSummary = {
      ...summary,
      detectedCount,
      synthesizedCount,
      totalEntities: visualEntities.length,
      estimatedSceneCoverage: `${Math.min(100, Math.round((visualEntities.length / Math.max(1, minVisualEntities)) * 100))}%`,
      needsExternalImages: visualEntities.some((v: VisualEntity) => v.type === 'map' || v.type === 'globe'),
      performanceWarnings,
      hardClaimsCovered: hardClaims.length > 0 ? 'yes' : 'no',
      keyConceptsCount: keyConcepts.length,
      peakZoneCount: peakZones.length,
      restZoneCount: restZones.length,
      narrativeBeatsCount: narrativeBeats.length,
    };

    return NextResponse.json({
      success: true,
      script,
      visualEntities,
      summary: enrichedSummary,
      backgroundSpecs,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}