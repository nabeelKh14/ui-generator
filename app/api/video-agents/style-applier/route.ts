import { NextResponse } from 'next/server';
import { visualStylePresets, designSystems } from "@/src/design-system";
import type { StylePreset } from "@/src/presets/visualStylePresets";

function getChartColors(designSystemId: string): string[] {
  const system = designSystems[designSystemId as keyof typeof designSystems] || designSystems.taste;
  return system.palette.accents || [system.palette.accent, system.palette.accentMuted];
}

type DesignSystemId = string;

function getStylePreset(name: string) {
  return visualStylePresets[name] || visualStylePresets['data-documentary'] || visualStylePresets['dark_premium_data'];
}

function mergeWithRecommendations(preset: ReturnType<typeof getStylePreset>, recommendations: Record<string, unknown>) {
  const merged = { ...preset };

  const motionIntensity = recommendations.motionIntensity as number | undefined;
  const visualDensity = recommendations.visualDensity as number | undefined;
  const animationPersonality = recommendations.animationPersonality as string | undefined;
  const backgroundStyle = recommendations.backgroundStyle as string | undefined;
  const pacingStrategy = recommendations.pacingStrategy as string | undefined;

  if (motionIntensity !== undefined) {
    if (motionIntensity >= 8) {
      merged.motion_style = (preset.motion_style || "") + "_explosive";
      merged.transition_style = (preset.transition_style || "") + "_dynamic";
    } else if (motionIntensity <= 3) {
      merged.motion_style = (preset.motion_style || "") + "_restrained";
      merged.transition_style = (preset.transition_style || "") + "_subtle";
    }
  }

  if (animationPersonality) {
    if (animationPersonality === "explosive") {
      merged.motion_style = (merged.motion_style || preset.motion_style || "") + "_bouncy";
      merged.emphasis_style = "scale_pop";
    } else if (animationPersonality === "restrained") {
      merged.motion_style = (merged.motion_style || preset.motion_style || "") + "_smooth";
      merged.emphasis_style = "color_highlight";
    }
  }

  if (visualDensity !== undefined) {
    if (visualDensity >= 7) {
      merged.chart_style = (preset.chart_style || "") + "_dense";
    } else if (visualDensity <= 3) {
      merged.chart_style = (preset.chart_style || "") + "_minimal";
    }
  }

  if (backgroundStyle) {
    if (backgroundStyle === "dramatic") {
      merged.texture_usage = (preset.texture_usage || "") + "_glow";
      merged.emphasis_style = "glow_effect";
    } else if (backgroundStyle === "minimal") {
      merged.texture_usage = "none";
    }
  }

  if (pacingStrategy) {
    if (pacingStrategy === "spread_peaks") {
      merged.transition_style = (merged.transition_style || preset.transition_style || "") + "_extended";
    } else if (pacingStrategy === "cluster_peaks") {
      merged.transition_style = (merged.transition_style || preset.transition_style || "") + "_quick";
    }
  }

  return merged;
}

export async function POST(req: Request) {
  try {
    const { requestedPreset, analysis, componentMapping, visualEntities, customOverrides, recommendations } = await req.json();

    if (!requestedPreset) {
      return NextResponse.json(
        { error: "Style preset is required" },
        { status: 400 }
      );
    }

    const presetName = requestedPreset.toLowerCase().replace(/[^a-z0-9_-]/g, "_");
    let preset = getStylePreset(presetName);

    if (recommendations) {
      preset = mergeWithRecommendations(preset, recommendations);
    }

    const requiredProperties = [
      "palette",
      "typography",
      "motion_style",
      "transition_style",
      "chart_style",
      "shape_language",
      "texture_usage",
      "ui_treatment",
      "policy_3d",
      "caption_style",
      "emphasis_style",
    ];

    const missingProperties = requiredProperties.filter(
      (prop) => !(preset as unknown as StylePreset)[prop as keyof StylePreset]
    );

    if (missingProperties.length > 0) {
      return NextResponse.json({
        success: true,
        preset,
        warning: `Missing properties: ${missingProperties.join(", ")}`,
        appliedPreset: presetName,
        validation: {
          isValid: false,
          missingProperties,
          fallback: "dark_premium_data",
        },
      });
    }

    const designTokens: Record<string, unknown> = {
      colors: {
        background: preset.palette.background,
        primary: preset.palette.primary,
        secondary: preset.palette.secondary,
        accent: preset.palette.accents[0],
        accent2: preset.palette.accents[1] || preset.palette.accents[0],
        accent3: preset.palette.accents[2] || preset.palette.accents[0],
      },
      typography: {
        heading: preset.typography.heading,
        body: preset.typography.body,
        style: preset.typography.style,
      },
      motion: {
        style: preset.motion_style,
        transition: preset.transition_style,
        staggerDelay: preset.motion_style.includes("snappy") ? 80 : 120,
        easing: preset.motion_style.includes("spring")
          ? "ease-out-elastic"
          : preset.motion_style.includes("smooth")
          ? "ease-in-out"
          : "ease-out",
      },
      chart: {
        style: preset.chart_style,
        colors: preset.palette.accents,
      },
      shape: {
        language: preset.shape_language,
        borderRadius:
          preset.shape_language === "rounded_rectangles" ? 12 : preset.shape_language === "squircles_and_nested_radii" ? 16 : 0,
      },
      texture: {
        usage: preset.texture_usage,
        css: preset.texture_usage === "subtle_film_grain"
          ? "filter: url(#film-grain)"
          : preset.texture_usage === "subtle_crt_scanlines"
          ? "background: repeating-linear-gradient(...)"
          : "none",
      },
      ui: {
        treatment: preset.ui_treatment,
        glassmorphism: preset.ui_treatment.includes("glass"),
        blur: preset.ui_treatment.includes("glass") ? 20 : 0,
      },
      policy3D: preset.policy_3d,
      caption: preset.caption_style,
      emphasis: preset.emphasis_style,
    };

    // Map preset name to design system ID for chart colors
    const designSystemId = presetName.replace(/-/g, "_") || "dark_premium_data";
    const chartColors = designSystems[designSystemId as keyof typeof designSystems] 
      ? getChartColors(designSystemId)
      : getChartColors("dark_premium_data");

    const policyValidations = [];

    if (preset.policy_3d === "avoid" && componentMapping?.some((c: { category?: string }) => c.category === "3d")) {
      policyValidations.push({
        rule: "policy_3d",
        status: "violated",
        message: "3D components requested but preset policy is 'avoid'",
        suggestedAction: "Use 2D fallback for 3D components",
      });
    }

    if (preset.policy_3d === "hero_moments" && componentMapping?.filter((c: { category?: string }) => c.category === "3d").length > 1) {
      policyValidations.push({
        rule: "policy_3d",
        status: "warning",
        message: "Multiple 3D components but preset only allows hero moments",
        suggestedAction: "Limit 3D to 1-2 hero moments",
      });
    }

    if (preset.caption_style === "typewriter_box" && componentMapping?.length > 10) {
      policyValidations.push({
        rule: "caption_style",
        status: "warning",
        message: "Many scenes but typewriter caption may not keep pace",
        suggestedAction: "Consider reducing scene count or using minimal_bottom captions",
      });
    }

if (customOverrides) {
      type DesignTokens = Record<string, unknown>;
      Object.keys(customOverrides).forEach((key) => {
        const existing = (designTokens as DesignTokens)[key];
        const newValues = customOverrides[key];
        if (existing && typeof existing === 'object' && newValues && typeof newValues === 'object') {
          (designTokens as DesignTokens)[key] = { ...existing as object, ...newValues as object };
        } else if (newValues) {
          (designTokens as DesignTokens)[key] = newValues;
        }
      });
    }

    return NextResponse.json({
      success: true,
      preset: presetName,
      designTokens,
      chartColors,
      policyValidations,
      validation: {
        isValid: policyValidations.filter((v) => v.status === "violated").length === 0,
        policyViolations: policyValidations.filter((v) => v.status === "violated"),
        policyWarnings: policyValidations.filter((v) => v.status === "warning"),
      },
      availablePresets: Object.keys(visualStylePresets),
      availableDesignSystems: Object.keys(designSystems),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}