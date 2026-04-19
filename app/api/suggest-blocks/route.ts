import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const BLOCK_SUGGESTION_PROMPT = `
Based on scene energy level, suggest 3-5 optimal visual components.

Scene Energy Guidelines:
- Energy 1-3 (Low): Subtle components like sparklines, minimal typography, calm backgrounds
- Energy 4-6 (Medium): Balanced components like charts, data cards, editorial layouts
- Energy 7-10 (High): Dynamic components like kinetic typography, particles, glitch effects

Available Components:
- chart_bar: Bar Chart for comparisons
- chart_sparkline: Compact trend visualization
- chart_line: Trends over time
- counter_number: Animated number counting
- stat_burst: Impactful single statistic
- data_card: Compact data with context
- kinetic_typography: Animated text choreography
- staggered_text: Words animate in sequence
- glitch_text: Digital distortion effect
- editorial_news: News-style typography
- quote_pull: Featured quote
- timeline_sequence: Sequential events
- process_flow: Step-by-step workflow
- bento_grid: Asymmetric grid layout
- split_screen: Side-by-side comparison
- particle_explosion: Animated particles
- silk_background: Flowing gradient
- magic_rings: Concentric circles
- line_waves: Wavy line animation
- aurora_blur: Northern lights effect

Return JSON with:
{
  "suggestions": [
    {
      "type": "component_type",
      "confidence": 0.0-1.0,
      "reason": "Why this component fits the energy level"
    }
  ]
}
`;

export async function POST(req: Request) {
  try {
    const { energy, scene_type, existing_blocks } = await req.json();

    if (energy === undefined) {
      return NextResponse.json(
        { error: "energy is required" },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      const fallbackSuggestions = getFallbackSuggestions(energy);
      return NextResponse.json({ suggestions: fallbackSuggestions });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: JSON.stringify({
                energy_level: energy,
                scene_type: scene_type || "general",
                existing_blocks: existing_blocks || [],
              }),
            },
          ],
        },
      ],
      config: {
        systemInstruction: BLOCK_SUGGESTION_PROMPT,
        temperature: 0.3,
      },
    });

    const responseText = response.text ?? '';

    let suggestions;
    try {
      const jsonMatch = responseText.match(/```json\n?([\s\S]*?)\n?```/) ||
                       responseText.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        suggestions = parsed.suggestions || [];
      } else {
        suggestions = getFallbackSuggestions(energy);
      }
    } catch {
      suggestions = getFallbackSuggestions(energy);
    }

    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error("Error in suggest-blocks:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error", suggestions: [] },
      { status: 500 }
    );
  }
}

function getFallbackSuggestions(energy: number) {
  if (energy >= 7) {
    return [
      { type: "kinetic_typography", confidence: 0.9, reason: "High energy suits dynamic text animations" },
      { type: "particle_explosion", confidence: 0.8, reason: "Particles add visual impact for high energy scenes" },
      { type: "glitch_text", confidence: 0.7, reason: "Glitch effects match intense energy levels" },
      { type: "stat_burst", confidence: 0.6, reason: "Bold stat display for impactful moments" },
      { type: "counter_number", confidence: 0.5, reason: "Animated counters draw attention" },
    ];
  } else if (energy >= 4) {
    return [
      { type: "chart_bar", confidence: 0.9, reason: "Balanced energy suits data visualization" },
      { type: "data_card", confidence: 0.8, reason: "Clean data cards for medium intensity" },
      { type: "timeline_sequence", confidence: 0.7, reason: "Process visualization fits moderate pace" },
      { type: "editorial_news", confidence: 0.6, reason: "Professional typography for informative content" },
      { type: "quote_pull", confidence: 0.5, reason: "Featured quotes add variety" },
    ];
  } else {
    return [
      { type: "chart_sparkline", confidence: 0.9, reason: "Subtle sparklines for low energy" },
      { type: "staggered_text", confidence: 0.8, reason: "Gentle text animations" },
      { type: "silk_background", confidence: 0.7, reason: "Calm flowing gradients" },
      { type: "magic_rings", confidence: 0.6, reason: "Minimal animated circles" },
      { type: "editorial_news", confidence: 0.5, reason: "Clean typography focus" },
    ];
  }
}
