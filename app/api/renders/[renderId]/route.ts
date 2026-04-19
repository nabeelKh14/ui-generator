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

function writeRenders(renders: RenderEntry[]) {
  const indexPath = path.join(process.cwd(), "renders", "renders.json");
  fs.writeFileSync(indexPath, JSON.stringify(renders, null, 2));
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ renderId: string }> }
) {
  try {
    const { renderId } = await params;
    const renders = readRenders();
    const render = renders.find((r) => r.renderId === renderId);
    if (!render) {
      return NextResponse.json({ error: "Render not found" }, { status: 404 });
    }
    return NextResponse.json({ render });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ renderId: string }> }
) {
  try {
    const { renderId } = await params;
    const body = await req.json();
    const renders = readRenders();
    const index = renders.findIndex((r) => r.renderId === renderId);

    if (index === -1) {
      return NextResponse.json({ error: "Render not found" }, { status: 404 });
    }

    const allowedFields = ["title", "notes", "tags", "rating", "thumbnailFile"];
    const updates: Partial<RenderEntry> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        (updates as Record<string, unknown>)[field] = body[field];
      }
    }

    renders[index] = { ...renders[index], ...updates };
    writeRenders(renders);

    return NextResponse.json({ success: true, render: renders[index] });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
