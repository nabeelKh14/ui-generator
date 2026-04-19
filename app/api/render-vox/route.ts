import { NextResponse } from "next/server";
import { exec } from "child_process";
import path from "path";
import fs from "fs";
import { promisify } from "util";

const execAsync = promisify(exec);

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const {
      audioFile,
      transcriptFile,
      durationInFrames = 1800,
    } = await req.json();

    const workspaceRoot = "/Users/openclaw/Desktop/git shit";
    const uiGeneratorDir = "/Users/openclaw/Desktop/ui-generator";
    const outputFileName = `vox-render-${Date.now()}.mp4`;

    // Save to ui-generator public directory so it can be served
    const outputPath = path.join(uiGeneratorDir, "public", outputFileName);

    const command = `cd "${workspaceRoot}" && npx remotion render src/index.ts VoxVideo "${outputPath}" --duration-in-frames=${Math.min(durationInFrames, 300)} --fps=30`;

    console.log("Rendering Vox video...");
    console.log("Command:", command);

    const { stdout, stderr } = await execAsync(command, {
      cwd: workspaceRoot,
      timeout: 15 * 60 * 1000,
    });

    console.log("stdout:", stdout.slice(-500));
    if (stderr) console.log("stderr:", stderr.slice(-500));

    if (!fs.existsSync(outputPath)) {
      return NextResponse.json(
        {
          success: false,
          error: "Render completed but output file not found",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      videoUrl: `/${outputFileName}`,
      durationInFrames,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error("Render error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
