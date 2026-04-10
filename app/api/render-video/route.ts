import { NextResponse } from "next/server";
import { exec } from "child_process";
import path from "path";
import fs from "fs";
import { promisify } from "util";

const execAsync = promisify(exec);

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { audioFile, transcriptFile } = await req.json();

    if (!audioFile || !transcriptFile) {
      return NextResponse.json(
        { error: "Missing audio or transcript" },
        { status: 400 },
      );
    }

    const rootDir = path.join(process.cwd(), "..");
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

    // durationInFrames is the single source of truth
    let durationInFrames = 300;
    if (Array.isArray(transcriptData) && transcriptData.length > 0) {
      const lastPhrase = transcriptData[transcriptData.length - 1];
      durationInFrames = Math.ceil(lastPhrase.end * 30) + 30;
    }

    const outputFileName = `render-${Date.now()}.mp4`;
    const outputPath = path.join(
      rootDir,
      "ui-generator",
      "public",
      outputFileName,
    );

    // Write props to a file to avoid Windows escaping issues
    const propsFile = path.join(publicDir, "render-props.json");
    fs.writeFileSync(
      propsFile,
      JSON.stringify({ audioFile, transcriptFile, durationInFrames }),
    );

    // Props path relative to rootDir (where command runs)
    const propsRelativePath = path.join(
      "ui-generator",
      "public",
      "render-props.json",
    );

    const command = `cd "${rootDir}" && npx remotion render src/GeneratedRoot.tsx GeneratedVideo "${outputPath}" --props="${propsRelativePath}" --public-dir=ui-generator/public --duration-in-frames=${durationInFrames}`;

    console.log("Running command:", command);
    console.log("Working directory:", rootDir);

    const { stdout, stderr } = await execAsync(command, {
      cwd: rootDir,
      timeout: 10 * 60 * 1000, // 10 minutes timeout
    });

    console.log("Render stdout:", stdout);
    if (stderr) {
      console.log("Render stderr:", stderr);
    }

    const fileExists = fs.existsSync(outputPath);
    if (!fileExists) {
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

    return NextResponse.json({
      success: true,
      videoUrl: `/${outputFileName}`,
      durationInFrames,
    });
  } catch (error: any) {
    console.error("Render error:", error);
    return NextResponse.json(
      {
        error: error.message,
        stdout: error.stdout,
        stderr: error.stderr,
      },
      { status: 500 },
    );
  }
}
