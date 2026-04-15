import { NextResponse } from 'next/server';
import { visualStylePresets, designSystems, getChartColors, type DesignSystemId } from "@/src/design-system";

function getStylePreset(name: string) {
  return visualStylePresets[name] || visualStylePresets['data-documentary'] || visualStylePresets['dark_premium_data'];
}

export async function POST(req: Request) {
  try {
    const { requestedPreset, analysis, componentMapping, visualEntities, customOverrides } = await req.json();

    if (!requestedPreset) {
      return NextResponse.json(
        { error: "Style preset is required" },
        { status: 400 }
      );
    }

    const presetName = requestedPreset.toLowerCase().replace(/[^a-z0-9_-]/g, "_");
    const preset = getStylePreset(presetName);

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

    interface StylePreset {
      palette?: string;
      typography?: string;
      motion_style?: string;
      transition_style?: string;
      chart_style?: string;
      shape_language?: string;
      texture_usage?: string;
      ui_treatment?: string;
      policy_3d?: string;
      caption_style?: string;
      emphasis_style?: string;
    }

    const missingProperties = requiredProperties.filter(
      (prop) => !(preset as StylePreset)[prop as keyof StylePreset]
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

    const designTokens = {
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
    const designSystemId = (presetName.replace(/-/g, "_") || "dark_premium_data") as DesignSystemId;
    const chartColors = designSystems[designSystemId] 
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
      interface DesignTokens {
        [key: string]: unknown;
      }
      Object.keys(customOverrides).forEach((key) => {
        (designTokens as DesignTokens)[key] = { ...(designTokens as DesignTokens)[key], ...customOverrides[key] };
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