import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { CinematicInfographicSpecV2Schema } from "../../../src/schemas/cinematicInfographicSchema";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { script, transcript, metadata, visualEntities, recommendations } = await req.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "API key is missing" },
        { status: 500 },
      );
    }

    const userPrompt = `
You are the Cinematic Planner Agent for high-end animated explainer videos.

VISUAL INTELLIGENCE CONTEXT:
${JSON.stringify(visualEntities || [])}

Use the provided visual entities to populate scene blocks. Each entity has a \`id\`, \`type\`, \`renderMethod\`, \`animation_hint\`, \`data\`, \`placement\`, and \`styleTreatment\`. Reference entity IDs in blocks where applicable.

When populating scene blocks, prefer using the provided visualEntities. If the script mentions something that matches a detected entity, reference it. If a narrative moment lacks a visual, use the synthesis guidelines to pick an appropriate entity from the provided list.

CRITICAL PLANNING RULES:
1. One scene = one idea, one emotional job, one reveal
2. One shot = one focal anchor; if there are two, the scene will feel muddy
3. Every 6-10 seconds, introduce novelty through scale shift, framing shift, metaphor shift, or proof shift
4. Alternate abstraction levels: statement → mechanism → example → proof
5. Add contrast_with_previous_scene as a required field everywhere
6. Add why_this_scene_is_not_generic as a required self-critique field
7. Story first, shot second, blocks last
8. VISUAL DETECTION: Analyze the script to identify visual elements:
   - Images: Look for references to photos, pictures, screenshots, diagrams, illustrations (e.g., "as you can see in this photo", "the chart shows", "this image illustrates")
   - 2D Shapes: globe, map, chart, graph, icon, logo
   - For each visual entity, specify the appropriate rendering method
9. IMAGE STRATEGY: When the topic mentions something visual that exists in real life (photos, diagrams, screenshots), fetch relevant images from external sources. Use image components for: photos, screenshots, diagrams, real-world references.
10. ASSET GENERATION: For each detected visual element, provide specific rendering instructions:
   - "photo of X" -> image_display component
   - "compare A vs B" -> image_comparison component  
   - "gallery of images" -> image_gallery component
   - "globe" -> globe_component (SVG)
   - "data" -> chart_element
   - "location" -> map_element
11. BACKGROUND vs FOREGROUND: Determine whether each visual serves as background texture, supporting context, or primary subject based on narrative importance.
12. VARIETY & BALANCE: Avoid overloading with visuals. Use 2D shapes for abstract/concepts, real images for concrete references. One dominant visual per scene max.

ENTITY DISTRIBUTION LOGIC:
- Match each visual entity's targetBeats to the scene's narrative beat range
- Allocate entity count per scene based on narrative_job:
  | narrative_job | entity_count | example_types |
  |--------------|-------------|--------------|
  | hook | 2-3 | kinetic_headline + stat_burst |
  | context | 1-2 | background + icon_cluster |
  | problem | 2 | comparison + typography |
  | mechanism | 2-3 | process_diagram + timeline |
  | evidence | 2-3 | chart + stat_burst + annotation |
  | comparison | 3-4 | chart + chart + comparison_table |
  | implication | 2 | globe + abstract_shape |
  | takeaway | 2-3 | data_monument + quote |
  | cta | 1-2 | branding + progress_bar |
- Entity complexity must match scene duration (complex = 5-8s, simple = 2-4s)
- No scene should have more than 4 blocks (visual overload)
- At least 80% of scenes must have visual_entity_id populated in blocks
- All primary/supporting entities must be assigned to a scene block

============================================
RECOMMENDATIONS (MUST APPLY THESE):
============================================
motionIntensity: ${recommendations?.motionIntensity || 5} (1-10)
- 8-10: explosive animations, high contrast transitions
- 4-7: fluid animations, smooth transitions  
- 1-3: restrained, subtle animations, minimal motion

visualDensity: ${recommendations?.visualDensity || 5} (1-10)
- 8-10: More entities per scene (2-3), shorter scenes (5-7s), complex compositions
- 4-7: Balanced (1-2 per scene), standard scenes (7-9s)
- 1-3: Minimal entities (1 per scene), longer scenes (8-12s), breathing room

pacingStrategy: ${recommendations?.pacingStrategy || 'steady'}
- "cluster_peaks": Group high-intensity visuals together, rest between
- "spread_peaks": Distribute high-intensity across video
- "steady": Even distribution

animationPersonality: ${recommendations?.animationPersonality || 'fluid'}
- "explosive": Use pop, glitch, explode, cascade entries
- "fluid": Use scale_up, rise, wave, stagger
- "restrained": Use fade_in, draw_path only

backgroundStyle: ${recommendations?.backgroundStyle || 'ambient'}
- "dramatic": aurora, particles, high opacity
- "ambient": gradient, silk, medium opacity
- "minimal": none, subtle, low opacity

Apply these to all scenes in the plan.

SCHEMA OUTPUT (must follow this exact structure):

{
  "metadata": {
    "title": "video title",
    "objective": "what this video accomplishes",
    "audience": "who this is for",
    "tone": "documentary|explainer|essayistic|product-cinematic",
    "aspect_ratio": "16:9|9:16|1:1",
    "duration_target": number in seconds,
    "brand_style_preset": "style reference"
  },
  "creative_direction": {
    "visual_thesis": "one sentence: 'clean technical wonder with cinematic restraint'",
    "emotional_promise": "what the viewer should feel overall",
    "editorial_mode": "documentary|explainer|essayistic|product-cinematic",
    "aesthetic_keywords": ["keyword1", "keyword2", "keyword3"],
    "anti_reference_keywords": ["template SaaS", "neon slop"],
    "motif_system": ["recurring element 1", "recurring element 2"],
    "material_language": "glass|paper|brushed metal|clay|grid-light",
    "lighting_language": "how light behaves",
    "color_dramaturgy": "how color changes with story",
    "typography_behavior": "restrained|assertive|editorial|kinetic",
    "novelty_strategy": "how each section avoids repetition"
  },
  "audience_cognition": {
    "audience_state_before": "what viewer already thinks/believes",
    "core_question": "the question this video answers",
    "misconceptions_to_break": ["misconception1"],
    "insight_ladder": ["step1", "step2", "step3"],
    "final_takeaway": "the one thing they remember"
  },
  "sequences": [
    {
      "sequence_id": "seq_1",
      "title": "sequence title",
      "narrative_role": "hook|orientation|problem|mechanism|evidence|comparison|implication|takeaway|cta",
      "start_time": 0,
      "end_time": 10,
      "energy_curve": ["whisper", "calm", "steady"],
      "beats": [
        {
          "beat_id": "beat_1",
          "purpose": "what this beat accomplishes",
          "question_raised": "optional question",
          "answer_delivered": "optional answer",
          "emotional_shift": "how viewer emotion changes",
          "proof_type": "none|example|mechanism|data|comparison|testimonial",
          "novelty_source": "what makes this structurally fresh",
          "contrast_from_previous": "how this differs from last beat"
        }
      ],
      "sequence_visual_strategy": "visual approach",
      "transition_logic_in": "how we enter this sequence",
      "transition_logic_out": "how we exit this sequence"
    }
  ],
  "scenes": [
    {
      "scene_id": "scene_1",
      "sequence_id": "seq_1",
      "start_time": 0,
      "end_time": 5,
      "narrative_job": "ONE job only - what does this scene accomplish?",
      "emotional_job": "what feeling does this evoke?",
      "key_reveal": "the single most important reveal",
      "why_this_scene_is_not_generic": "REQUIRED: what makes this memorable?",
      "contrast_with_previous_scene": "how this differs from what came before",
      "information_beats": [
        {
          "beat_id": "info_1",
          "statement": "the core claim",
          "support_data": "optional data",
          "on_screen_priority": "high|medium|low",
          "reveal_order": 1,
          "dwell_time": 2,
          "simplification_rule": "how to keep readable",
          "proof_asset_needed": "optional"
        }
      ],
      "shots": [
        {
          "shot_id": "shot_1",
          "shot_type": "hero_frame|macro_detail|diagrammatic|data_focus|ui_insert|environmental|comparison|timeline|kinetic_typography|object_reveal",
          "duration": 3,
          "shot_goal": "one cognitive job",
          "reveal_type": "question|withhold_then_reveal|progressive_build|contrast_cut|before_after|zoom_in_explanation|system_walkthrough|proof_montage|payoff",
          "framing": "centered_monumental|asymmetric_editorial|rule_of_thirds|deep_layered|minimal_negative_space|dense_information_field",
          "camera_move": "locked|push_in|pull_out|orbit|parallax_drift|tilt_reveal|pan|whip_pan|crane|handheld_sim",
          "focal_anchor": "what eye tracks first",
          "foreground_midground_background": ["fg element", "mg element", "bg element"],
          "depth_strategy": "how to create visual depth",
          "lighting_cue": "lighting instruction",
          "motion_accent": "the key motion moment",
          "surprise_moment": "the unexpected element (optional)",
          "hold_reason": "why we hold (optional)",
          "exit_logic": "how we exit this shot"
        }
      ],
      "blocks": [
        {
          "block_id": "block_1",
          "type": "chart|metric_card|stat_burst|kinetic_headline|typewriter_segment|rotating_word_carousel|chat_ui|dm_sequence|timeline|comparison_table|process_diagram|arrow_flow|icon_cluster|map|animated_svg_shape|progress_bar|hero_3d_object|physics_moment|lottie_insert|skia_draw_sequence|audio_waveform|captions|emoji_reaction_layer|stylized_accent_effects|globe_component|country_highlight|chart_svg|graph_element|data_viz_circle|image_display|image_comparison|image_gallery|image_with_text",
          "role_in_shot": "primary_subject|supporting_context|annotation|transition_device|texture|background_element",
          "visual_dominance": 1-5,
          "reason_to_exist": "why this block is necessary",
          "entry_behavior": "how it enters",
          "active_behavior": "animation while visible",
          "exit_behavior": "how it exits",
          "data_binding": "entity ID from visualEntities array (e.g., 've_01')",
          "visual_entity_id": "ID of the synthesized/detected visual entity that powers this block",
          "text_content": "optional text",
          "visual_entity": "the visual being rendered (e.g., 'globe', 'map', 'chart', 'logo', 'city', 'person', 'product')",
          "asset_generation_method": "2d_svg|svg_animation|custom_svg|data_driven_render",
          "placement": "background|left_side|right_side|center|inset|corner",
          "style_treatment": "stylistic description (e.g., 'semicircle rotating slowly', 'highlighted country in accent color', 'minimal line chart')"
        }
      ],
      "narration_text": "voiceover text",
      "on_screen_text_strategy": "how text reinforces or contrasts narration",
      "pacing_note": "tempo, rhythm, timing notes",
      "success_criteria": "how we know this scene worked"
    }
  ],
  "style_guardrails": {
    "ban_generic_feature_grid": true,
    "ban_overuse_of_same_transition": true,
    "ban_centered_everything": true,
    "ban_constant_max_energy": true,
    "ban_decorative_motion_without_information": true,
    "require_scene_contrast": true,
    "require_single_focal_anchor_per_shot": true,
    "require_novelty_every_n_seconds": 8,
    "require_motif_recurrence": true
  },
  "quality_review": {
    "clarity_score": 1-10,
    "cinematic_score": 1-10,
    "novelty_score": 1-10,
    "pacing_score": 1-10,
    "anti_generic_score": 1-10,
    "information_density_score": 1-10,
    "visual_coverage_score": number (0-100, % of scenes with at least one block with a visual_entity_id),
    "visual_diversity_score": number (0-10, penalize if >60% use same renderMethod),
    "synthesis_notes": ["note about any entities that were synthesized vs detected"],
    "revision_notes": ["note1"]
  }
}

Script: ${script}

Transcript: ${JSON.stringify(transcript || [])}

Metadata: ${JSON.stringify(metadata || {})}

Return ONLY valid JSON matching this schema. Do not include any markdown formatting or explanation.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: userPrompt,
      config: {
        temperature: 0.3,
      },
    });

    let jsonStr = response.text || "{}";
    jsonStr = jsonStr.replace(/^```json\n?/, "").replace(/\n?```$/, "");

    let parsed;
    try {
      parsed = JSON.parse(jsonStr);
      const validated = CinematicInfographicSpecV2Schema.parse(parsed);
      
      const scenes = validated.scenes || [];
      const scenesWithEntities = scenes.filter(s => 
        s.blocks?.some(b => (b as { visual_entity_id?: string }).visual_entity_id)
      ).length;
      const coverage = scenesWithEntities > 0 ? Math.round((scenesWithEntities / scenes.length) * 100) : 0;
      
      validated.quality_review = {
        clarity_score: validated.quality_review?.clarity_score ?? 5,
        cinematic_score: validated.quality_review?.cinematic_score ?? 5,
        novelty_score: validated.quality_review?.novelty_score ?? 5,
        pacing_score: validated.quality_review?.pacing_score ?? 5,
        anti_generic_score: validated.quality_review?.anti_generic_score ?? 5,
        information_density_score: validated.quality_review?.information_density_score ?? 5,
        revision_notes: validated.quality_review?.revision_notes || [],
      };
      
      if (coverage < 80) {
        validated.quality_review.revision_notes.push(
          `Warning: Only ${coverage}% scenes have visual entities. Target is 80%.`
        );
      }
      validated.quality_review.visual_coverage_score = coverage;
      
      return NextResponse.json({ success: true, plan: validated });
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Validation failed';
      console.warn("Schema validation failed, returning raw parse:", message);
      return NextResponse.json({
        success: true,
        plan: parsed || {},
        raw: jsonStr,
      });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
