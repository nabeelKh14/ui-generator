import { NextResponse } from "next/server";
import { exec } from "child_process";
import path from "path";
import fs from "fs";
import { promisify } from "util";

const execAsync = promisify(exec);

export const runtime = "nodejs";

function readRendersIndex(): Record<string, unknown>[] {
  const indexPath = path.join(process.cwd(), "renders", "renders.json");
  if (!fs.existsSync(indexPath)) return [];
  try {
    return JSON.parse(fs.readFileSync(indexPath, "utf-8"));
  } catch {
    return [];
  }
}

function writeRendersIndex(entries: Record<string, unknown>[]) {
  const indexPath = path.join(process.cwd(), "renders", "renders.json");
  fs.writeFileSync(indexPath, JSON.stringify(entries, null, 2));
}

function appendRenderEntry(entry: Record<string, unknown>) {
  const entries = readRendersIndex();
  const existing = entries.findIndex((e) => e.renderId === entry.renderId);
  if (existing >= 0) {
    entries[existing] = entry;
  } else {
    entries.unshift(entry); // prepend so newest is first
  }
  writeRendersIndex(entries);
}

export async function POST(req: Request) {
  let propsFile = "";

  try {
    const { audioFile, transcriptFile, stylePreset } = await req.json();

    if (!audioFile || !transcriptFile) {
      return NextResponse.json(
        { error: "Missing audio or transcript" },
        { status: 400 },
      );
    }

    const rootDir = process.cwd();
    const publicDir = path.join(process.cwd(), "public");
    const tPath = path.join(publicDir, transcriptFile);

    if (!fs.existsSync(tPath)) {
      return NextResponse.json(
        { error: "Transcript file not found", lookedFor: tPath },
        { status: 404 },
      );
    }

    let transcriptData;
    try {
      const rawContent = fs.readFileSync(tPath, "utf-8");
      transcriptData = JSON.parse(rawContent);
    } catch (parseError) {
      return NextResponse.json(
        { error: "Invalid transcript JSON", file: transcriptFile },
        { status: 500 },
      );
    }

    let durationInFrames = 300;
    if (Array.isArray(transcriptData) && transcriptData.length > 0) {
      const lastWord = transcriptData[transcriptData.length - 1];
      const audioDuration = lastWord.end;
      durationInFrames = Math.ceil(audioDuration * 30) + 30;

      console.log("Audio duration:", audioDuration, "seconds");
      console.log("Calculated frames:", durationInFrames);
    }

    console.log("Transcript file:", transcriptFile);
    console.log("Transcript entries:", transcriptData?.length || 0);

    const renderId = `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
    const outputFileName = `render-${Date.now()}.mp4`;
    const outputPath = path.join(publicDir, outputFileName);
    propsFile = path.join(publicDir, `render-props-${renderId}.json`);

    fs.writeFileSync(
      propsFile,
      JSON.stringify({ audioFile, transcriptFile, transcriptData, durationInFrames, stylePreset }),
    );

    const propsRelativePath = path.join("public", `render-props-${renderId}.json`);

    const command = `npx remotion render app/preview/RenderRoot.tsx GeneratedVideo --props="${propsRelativePath}" --public-dir=public --duration-in-frames=${durationInFrames} "${outputPath}"`;

    console.log("Running command:", command);
    console.log("Working directory:", rootDir);

    const { stdout, stderr } = await execAsync(command, {
      cwd: rootDir,
      timeout: 10 * 60 * 1000,
    });

    console.log("Render stdout:", stdout);
    if (stderr) {
      console.log("Render stderr:", stderr);
    }

    const fileExists = fs.existsSync(outputPath);
    if (!fileExists) {
      if (fs.existsSync(propsFile)) fs.unlinkSync(propsFile);
      return NextResponse.json(
        {
          error: "Render completed but output file not found",
          outputPath,
          stdout,
          stderr,
        },
        { status: 500 },
      );
    }

    const renderedAt = new Date().toISOString();

    const renderEntry = {
      renderId,
      videoFile: outputFileName,
      videoUrl: `/${outputFileName}`,
      audioFile,
      transcriptFile,
      stylePreset: stylePreset || null,
      durationInFrames,
      renderedAt,
    };

    appendRenderEntry(renderEntry);

    return NextResponse.json({
      success: true,
      videoUrl: `/${outputFileName}`,
      durationInFrames,
      renderId,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    const errorWithStack = error as Error & { stdout?: string; stderr?: string };
    try {
      if (propsFile && fs.existsSync(propsFile)) {
        fs.unlinkSync(propsFile);
      }
    } catch (cleanupError) {
      console.error("Failed to clean up props file:", cleanupError);
    }
    console.error("Render error:", error);
    return NextResponse.json(
      {
        error: errorMessage,
        stdout: errorWithStack.stdout,
        stderr: errorWithStack.stderr,
      },
      { status: 500 },
    );
  }
}
