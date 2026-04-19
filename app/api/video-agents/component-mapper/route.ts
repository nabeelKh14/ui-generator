import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { visualCapabilityRegistry } from "@/src/registry/visualCapabilityRegistry";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const INTENT_MAPPING: Record<string, string[]> = {
  statistic: ["stat_widgets", "charts"],
  comparison: ["charts", "diagrams"],
  sequence: ["diagrams", "ui_chat"],
  conversation: ["ui_chat"],
  abstract: ["3d", "physics", "shapes_svg"],
  system: ["diagrams", "shapes_svg"],
  volatility: ["charts"],
  social_proof: ["ui_chat", "typography"],
  ranking: ["charts"],
  hook: ["typography", "3d", "physics"],
  takeaway: ["typography", "stat_widgets"],
  trend: ["charts"],
  volume: ["charts", "stat_widgets"],
  process: ["diagrams"],
  geographic: ["shapes_svg"],
};

interface SelectionContext {
  intent: string;
  hasData: boolean;
  intensity: "low" | "medium" | "high";
  previousComponentId?: string;
}

function selectBestComponent(context: SelectionContext, candidates?: typeof visualCapabilityRegistry): string {
  let filtered = candidates || visualCapabilityRegistry;
  filtered = filtered.filter(c => c.component_id !== context.previousComponentId);

  if (context.hasData) {
    filtered = filtered.filter(c => c.data_compatibility);
  }

  const allowedCategories = INTENT_MAPPING[context.intent] || [];
  if (allowedCategories.length > 0) {
    filtered = filtered.filter(c => allowedCategories.includes(c.category));
  }

  if (filtered.length === 0) {
    return context.hasData ? "bar_chart_3d" : "kinetic_headline_01";
  }

  const intensityTarget = context.intensity === "high" ? 8 : context.intensity === "medium" ? 5 : 3;
  filtered.sort((a, b) => Math.abs(a.visual_intensity - intensityTarget) - Math.abs(b.visual_intensity - intensityTarget));

  return filtered[0].component_id;
}

export async function POST(req: Request) {
  try {
    const {
      visualEntities,
      analysis,
      stylePreset,
      classifiedMarkers,
      entitySceneContext,
      styleGuardrails,
      informationBeats,
    } = await req.json();

    if (!visualEntities && !classifiedMarkers) {
      return NextResponse.json(
        { error: "visualEntities or classifiedMarkers array is required" },
        { status: 400 }
      );
    }

    const guardrailFilters = {
      ban_generic_feature_grid: styleGuardrails?.ban_generic_feature_grid,
      ban_centered_everything: styleGuardrails?.ban_centered_everything,
      ban_constant_max_energy: styleGuardrails?.ban_constant_max_energy,
      ban_decorative_motion_without_information:
        styleGuardrails?.ban_decorative_motion_without_information,
      require_scene_contrast: styleGuardrails?.require_scene_contrast,
      require_single_focal_anchor_per_shot:
        styleGuardrails?.require_single_focal_anchor_per_shot,
      require_animation_completion: styleGuardrails?.require_animation_completion,
    };

    const source = visualEntities ? "visualEntities" : "visualEntities";
    const inputData = visualEntities || classifiedMarkers;

    interface VisualEntity {
      infoType?: string;
      data?: Record<string, unknown>;
      id?: string;
      visual_entity?: string;
      original?: string;
      renderMethod?: string;
      animation_hint?: { intensity?: "low" | "medium" | "high" };
      placement?: string;
      suggestedDuration?: number;
      source?: string;
    }

    const componentMapping = inputData.map((entity: VisualEntity, index: number) => {
      const infoType = entity.infoType || "statistic";
      const hasData = !!(entity.data && Object.keys(entity.data).length > 0);
      const entityId = entity.id || `marker_${index}`;
      const markerText = entity.visual_entity || entity.original || "";
      const suggestedRenderMethod = entity.renderMethod || null;

      const sceneContext = entitySceneContext?.find((e: any) => e.entityId === entity.id);

      const contextIntensity = sceneContext?.sceneEnergy
        ? sceneContext.sceneEnergy > 7 ? "high"
          : sceneContext.sceneEnergy > 4 ? "medium"
          : "low"
        : null;

      const intensity: "low" | "medium" | "high" =
        contextIntensity || entity.animation_hint?.intensity || (index % 3 === 0 ? "high" : index % 2 === 0 ? "medium" : "low");

      const previousComponentId =
        index > 0 ? componentMapping[index - 1]?.renderMethod : undefined;

      const sequenceRole = sceneContext?.sequenceNarrativeRole;
      const allShots = sceneContext?.allShots || [];
      const emotionalJob = sceneContext?.emotionalJob || '';
      const entitySceneId = sceneContext?.sceneId || '';

      const matchingBeat = informationBeats?.find(
        (b: any) => b.sceneId === entitySceneId
      );

      let filteredCandidates = visualCapabilityRegistry;
      if (guardrailFilters.ban_generic_feature_grid) {
        filteredCandidates = filteredCandidates.filter(
          c => !c.component_id.includes("feature_grid")
        );
      }
      let componentId: string;
      if (suggestedRenderMethod) {
        componentId = suggestedRenderMethod;
      } else {
        if (sequenceRole === "hook" && allShots.length > 1) {
          const hookCandidates = visualCapabilityRegistry.filter(c =>
            c.category === "typography" || c.category === "3d"
          );
          if (hookCandidates.length > 0) {
            componentId = hookCandidates[0].component_id;
          } else {
            componentId = selectBestComponent({ intent: infoType, hasData, intensity, previousComponentId });
          }
        } else if (sequenceRole === "takeaway" || sequenceRole === "cta") {
          const takeawayCandidates = visualCapabilityRegistry.filter(c =>
            c.category === "stat_widgets" || c.category === "typography"
          );
          if (takeawayCandidates.length > 0) {
            componentId = takeawayCandidates[0].component_id;
          } else {
            componentId = selectBestComponent({ intent: infoType, hasData, intensity, previousComponentId });
          }
        } else if (sequenceRole === "comparison" || sequenceRole === "evidence") {
          const evidenceCandidates = visualCapabilityRegistry.filter(c =>
            c.category === "charts" && c.data_compatibility
          );
          if (evidenceCandidates.length > 0) {
            componentId = evidenceCandidates[0].component_id;
          } else {
            componentId = selectBestComponent({ intent: infoType, hasData, intensity, previousComponentId });
          }
        } else if (emotionalJob?.toLowerCase().includes("tension") || emotionalJob?.toLowerCase().includes("urgency")) {
          const kineticCandidates = visualCapabilityRegistry.filter(c =>
            c.visual_intensity >= 7
          );
          if (kineticCandidates.length > 0) {
            componentId = kineticCandidates[0].component_id;
          } else {
            componentId = selectBestComponent({ intent: infoType, hasData, intensity, previousComponentId });
          }
        } else if (emotionalJob?.toLowerCase().includes("calm") || emotionalJob?.toLowerCase().includes("trust")) {
          const calmCandidates = visualCapabilityRegistry.filter(c =>
            c.visual_intensity <= 4
          );
          if (calmCandidates.length > 0) {
            componentId = calmCandidates[0].component_id;
          } else {
            componentId = selectBestComponent({ intent: infoType, hasData, intensity, previousComponentId });
          }
        } else {
          const shotType = sceneContext?.shotType || "hero_frame";

          if (shotType === "comparison" && !suggestedRenderMethod) {
            const comparisonCandidates = visualCapabilityRegistry.filter(c =>
              c.category === "charts" && c.component_id.includes("comparison")
            );
            if (comparisonCandidates.length > 0) {
              componentId = comparisonCandidates[0].component_id;
            } else {
              componentId = selectBestComponent({ intent: infoType, hasData, intensity, previousComponentId });
            }
          } else if (shotType === "data_focus" && !suggestedRenderMethod) {
            const dataCandidates = visualCapabilityRegistry.filter(c =>
              c.category === "charts" && c.data_compatibility
            );
            if (dataCandidates.length > 0) {
              componentId = dataCandidates[0].component_id;
            } else {
              componentId = selectBestComponent({ intent: infoType, hasData, intensity, previousComponentId });
            }
          } else if (shotType === "kinetic_typography" && !suggestedRenderMethod) {
            const typeCandidates = visualCapabilityRegistry.filter(c =>
              c.category === "typography"
            );
            if (typeCandidates.length > 0) {
              componentId = typeCandidates[0].component_id;
            } else {
              componentId = selectBestComponent({ intent: infoType, hasData, intensity, previousComponentId });
            }
          } else {
            componentId = selectBestComponent({
              intent: infoType,
              hasData,
              intensity,
              previousComponentId,
            });
          }
        }
      }

      const component = visualCapabilityRegistry.find(
        c => c.component_id === componentId
      );

      return {
        index,
        entityId,
        marker: markerText,
        infoType,
        componentId,
        componentName: component?.component_name || componentId,
        category: component?.category || "typography",
        intensity,
        hasData,
        renderMethod: componentId,
        data: entity.data || null,
        placement: entity.placement || "center",
        animationHint: entity.animation_hint || null,
        suggestedDuration: entity.suggestedDuration || 3,
        source: entity.source || "unknown",
        fallbackStrategy: component?.fallback_strategy || "static display",
        sceneId: sceneContext?.sceneId || null,
        narrativeJob: sceneContext?.sceneNarrativeJob || null,
        sceneEnergy: sceneContext?.sceneEnergy || null,
        shotType: sceneContext?.shotType || null,
        sequenceRole: sequenceRole || null,
        emotionalJob: emotionalJob || null,
        keyReveal: sceneContext?.keyReveal || null,
        beats: sceneContext?.beats || [],
        matchedBeat: matchingBeat ? {
          beat_id: matchingBeat.beat_id,
          statement: matchingBeat.statement,
          on_screen_priority: matchingBeat.on_screen_priority,
        } : undefined,
      };
    });

    interface ComponentMappingItem {
      category: string;
      renderMethod: string;
      componentId?: string;
      infoType?: string;
      fallbackStrategy?: string;
      matchedBeat?: {
        beat_id: string;
        statement: string;
        on_screen_priority: number;
      };
    }

    const categorySequence = componentMapping.map((m: ComponentMappingItem) => m.category);
    const renderMethodSequence = componentMapping.map((m: ComponentMappingItem) => m.renderMethod);
    interface ContrastViolation {
      index: number;
      message: string;
      suggestedFix: string;
    }
    const contrastViolations: ContrastViolation[] = [];

    for (let i = 1; i < categorySequence.length; i++) {
      if (categorySequence[i] === categorySequence[i - 1]) {
        contrastViolations.push({
          index: i,
          message: `Scene ${i} uses same category (${categorySequence[i]}) as scene ${i - 1}`,
          suggestedFix: `Consider using ${INTENT_MAPPING[componentMapping[i]?.infoType || "statistic"][0] || "typography"} instead`,
        });
      }
    }

    const renderMethodCounts: Record<string, number> = {};
    renderMethodSequence.forEach((method: string) => {
      renderMethodCounts[method] = (renderMethodCounts[method] || 0) + 1;
    });
    const totalBlocks = renderMethodSequence.length;
    Object.entries(renderMethodCounts).forEach(([method, count]) => {
      const percent = totalBlocks > 0 ? (count / totalBlocks) * 100 : 0;
      if (percent > 60) {
        contrastViolations.push({
          index: -1,
          message: `Render method ${method} appears in ${Math.round(percent)}% of blocks (${count}/${totalBlocks}). May feel repetitive.`,
          suggestedFix: `Consider varying with different renderMethod or reducing ${method} usage`,
        });
      }
    });

    const intensityCurve = componentMapping.map((m: ComponentMappingItem & { intensity: "low" | "medium" | "high" }) => m.intensity);
    const avgIntensity =
      intensityCurve.reduce((a: number, b: number) => {
        const map: Record<string, number> = { low: 3, medium: 5, high: 8 };
        return a + (map[b] || 5);
      }, 0) / componentMapping.length;

    return NextResponse.json({
      success: true,
      componentMapping,
      contrastValidation: {
        hasViolations: contrastViolations.length > 0,
        violations: contrastViolations,
        requiredAction: contrastViolations.length > 0 ? "reassign_components" : "none",
      },
      intensityAnalysis: {
        avgIntensity: Math.round(avgIntensity * 10) / 10,
        curve: intensityCurve,
        recommendation:
          avgIntensity > 6
            ? "Consider adding rest scenes for pacing"
            : avgIntensity < 4
            ? "Consider increasing some scenes for impact"
            : "Intensity curve is balanced",
      },
      registryStats: {
        totalComponents: visualCapabilityRegistry.length,
        matchedComponents: componentMapping.length,
        fallbackUsed: componentMapping.filter((m: ComponentMappingItem) =>
          m.fallbackStrategy?.includes("fallback")
        ).length,
      },
      source,
      guardrailValidation: guardrailFilters ? {
        checked: Object.keys(guardrailFilters).length,
        ban_generic_feature_grid: guardrailFilters.ban_generic_feature_grid
          ? componentMapping.some((m: { componentId?: string }) => m.componentId?.includes("feature_grid"))
            ? "VIOLATION"
            : "PASS"
          : "N/A",
        ban_centered_everything: guardrailFilters.ban_centered_everything
          ? componentMapping.some((m: { placement?: string }) => m.placement === "center")
            ? "VIOLATION"
            : "PASS"
          : "N/A",
        require_scene_contrast: guardrailFilters.require_scene_contrast
          ? contrastViolations.length > 0
            ? "VIOLATION"
            : "PASS"
          : "N/A",
      } : null,
      informationBeats: componentMapping.find((m: ComponentMappingItem) => m.matchedBeat)?.matchedBeat || null,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}