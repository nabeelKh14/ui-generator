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

    // durationInFrames is the single source of truth
    // Use the actual audio duration from the transcript
    let durationInFrames = 300;
    if (Array.isArray(transcriptData) && transcriptData.length > 0) {
      const lastWord = transcriptData[transcriptData.length - 1];
      const audioDuration = lastWord.end;
      durationInFrames = Math.ceil(audioDuration * 30) + 30; // Add 1 second buffer
      
      console.log("Audio duration:", audioDuration, "seconds");
      console.log("Calculated frames:", durationInFrames);
    }

    // Log for debugging
    console.log("Transcript file:", transcriptFile);
    console.log("Transcript entries:", transcriptData?.length || 0);
    console.log("Last word end time:", transcriptData?.[transcriptData.length - 1]?.end);

    const outputFileName = `render-${Date.now()}.mp4`;
    const outputPath = path.join(publicDir, outputFileName);

    // Write props to a file - include transcriptData directly so no fetching needed
    const propsFile = path.join(publicDir, "render-props.json");
    fs.writeFileSync(
      propsFile,
      JSON.stringify({ audioFile, transcriptFile, transcriptData, durationInFrames }),
    );

    // Props path relative to rootDir (where command runs)
    const propsRelativePath = path.join("public", "render-props.json");

    const command = `npx remotion render app/preview/RenderRoot.tsx GeneratedVideo --props="${propsRelativePath}" --public-dir=public --duration-in-frames=${durationInFrames} "${outputPath}"`;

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
