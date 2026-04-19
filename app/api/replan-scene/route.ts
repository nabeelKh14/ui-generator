import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { buildReplanPrompt } from "../../../src/planner/promptGenerator";

export async function POST(req: Request) {
  try {
    const {
      scene_id,
      visual_prompt,
      audio_prompt,
      transcript,
      scene_context,
      custom_instruction,
    } = await req.json();

    if (!scene_id || !custom_instruction) {
      return NextResponse.json(
        { error: "scene_id and custom_instruction are required" },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

    const scene = scene_context?.scene || {};
    const prompt = buildReplanPrompt(
      { ...scene, visual_prompt, audio_prompt },
      scene_context || {},
      custom_instruction
    );

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro-preview",
      contents: [
        {
          role: "user",
          parts: [
            {
              text: JSON.stringify({
                instruction: custom_instruction,
                current_scene: { visual_prompt, audio_prompt },
                context: {
                  previous: scene_context?.previous?.narrative_job,
                  next: scene_context?.next?.narrative_job,
                },
              }),
            },
          ],
        },
      ],
      config: {
        systemInstruction: prompt,
        temperature: 0.4,
        maxOutputTokens: 8192,
      },
    });

    const responseText = response.text ?? '';

    let parsedResponse;
    try {
      const jsonMatch = responseText.match(/```json\n?([\s\S]*?)\n?```/) ||
                       responseText.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        parsedResponse = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found in response");
      }
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError);
      return NextResponse.json(
        { error: "Failed to parse AI response", raw: responseText },
        { status: 500 }
      );
    }

    const { updated_scene, diff } = parsedResponse;

    return NextResponse.json({
      scene: updated_scene,
      diff: diff || { fields: [] },
      scene_id,
    });
  } catch (error) {
    console.error("Error in replan-scene:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
