import { visualCapabilityRegistry } from "../registry/visualCapabilityRegistry";

export interface SelectionContext {
  intent: "statistic" | "comparison" | "sequence" | "conversation" | "abstract" | "system" | "volatility" | "social_proof" | "ranking" | "hook" | "takeaway";
  hasData: boolean;
  intensity: "low" | "medium" | "high";
  previousComponentId?: string;
}

export function selectBestComponent(context: SelectionContext): string {
  let candidates = visualCapabilityRegistry.filter(c => c.component_id !== context.previousComponentId);

  // Filter by data compatibility
  if (context.hasData) {
    candidates = candidates.filter(c => c.data_compatibility);
  }

  // Filter by intent (simplified mapping)
  const intentMapping: Record<string, string[]> = {
    "statistic": ["stat_widgets", "charts"],
    "comparison": ["charts", "diagrams"],
    "sequence": ["diagrams", "ui_chat"],
    "conversation": ["ui_chat"],
    "abstract": ["3d", "physics", "shapes_svg"],
    "system": ["diagrams", "shapes_svg"],
    "volatility": ["charts"],
    "social_proof": ["ui_chat", "typography"],
    "ranking": ["charts"],
    "hook": ["typography", "3d", "physics"],
    "takeaway": ["typography", "stat_widgets"]
  };

  const allowedCategories = intentMapping[context.intent] || [];
  if (allowedCategories.length > 0) {
    candidates = candidates.filter(c => allowedCategories.includes(c.category));
  }

  // Fallback if no exact match
  if (candidates.length === 0) {
    return context.hasData ? "bar_chart_3d" : "kinetic_headline_01";
  }

  // Sort by intensity match
  const intensityTarget = context.intensity === "high" ? 8 : context.intensity === "medium" ? 5 : 3;
  candidates.sort((a, b) => Math.abs(a.visual_intensity - intensityTarget) - Math.abs(b.visual_intensity - intensityTarget));

  return candidates[0].component_id;
}
