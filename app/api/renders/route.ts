import { NextResponse } from "next/server";
import path from "path";
import fs from "fs";

export const runtime = "nodejs";

interface RenderEntry {
  renderId: string;
  videoFile: string;
  videoUrl: string;
  audioFile: string;
  transcriptFile: string;
  stylePreset: string | null;
  durationInFrames: number;
  renderedAt: string;
  title?: string;
  notes?: string;
  tags?: string[];
  rating?: number;
  thumbnailFile?: string;
}

function readRenders(): RenderEntry[] {
  const indexPath = path.join(process.cwd(), "renders", "renders.json");
  if (!fs.existsSync(indexPath)) return [];
  try {
    return JSON.parse(fs.readFileSync(indexPath, "utf-8"));
  } catch {
    return [];
  }
}

export async function GET() {
  try {
    const renders = readRenders();
    return NextResponse.json({ renders });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
