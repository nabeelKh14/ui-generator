import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const ROOT = path.join(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT, "public");
const RENDERS_DIR = path.join(ROOT, "renders");
const INDEX_FILE = path.join(RENDERS_DIR, "renders.json");
const THUMBS_DIR = path.join(PUBLIC_DIR, "thumbs");

interface RenderEntry {
  renderId: string;
  videoFile: string;
  videoUrl: string;
  audioFile: string | null;
  transcriptFile: string | null;
  stylePreset: string | null;
  durationInFrames: number;
  renderedAt: string;
  thumbnailFile: string | null;
  title: string | null;
  notes: string | null;
  tags: string[];
  rating: number | null;
}

function readDrafts(): Map<string, { audioFile?: string; transcriptFile?: string; script?: string; createdAt?: string }> {
  const draftsDir = path.join(ROOT, "drafts");
  const map = new Map<string, { audioFile?: string; transcriptFile?: string; script?: string; createdAt?: string }>();
  if (!fs.existsSync(draftsDir)) return map;

  for (const file of fs.readdirSync(draftsDir)) {
    if (!file.startsWith("draft-") || !file.endsWith(".json")) continue;
    const content = fs.readFileSync(path.join(draftsDir, file), "utf-8");
    try {
      const draft = JSON.parse(content);
      const ts = draft.timestamp;
      if (ts) {
        map.set(ts, {
          audioFile: draft.audioFile,
          transcriptFile: draft.transcriptFile,
          script: draft.script,
          createdAt: draft.createdAt,
        });
      }
    } catch {}
  }
  return map;
}

function findTranscriptForRender(renderTs: number, drafts: Map<string, { audioFile?: string; transcriptFile?: string; script?: string; createdAt?: string }>): string | null {
  // Build list of valid transcript-audio pairs (both files exist)
  const transcriptFiles = fs.readdirSync(PUBLIC_DIR)
    .filter(f => f.startsWith("transcript-") && f.endsWith(".json"))
    .map(f => ({
      file: f,
      ts: parseInt(f.replace("transcript-", "").replace(".json", ""), 10),
    }));

  const audioFiles = new Set(
    fs.readdirSync(PUBLIC_DIR)
      .filter(f => f.startsWith("audio-") && f.endsWith(".mp3"))
      .map(f => f.replace("audio-", "").replace(".mp3", ""))
  );

  const pairedTranscripts = transcriptFiles.filter(t => audioFiles.has(t.ts.toString()));

  // Sort by proximity to renderTs — find closest pair
  pairedTranscripts.sort((a, b) => {
    const aDiff = Math.abs(a.ts - renderTs);
    const bDiff = Math.abs(b.ts - renderTs);
    return aDiff - bDiff;
  });

  for (const t of pairedTranscripts) {
    if (Math.abs(t.ts - renderTs) < 14400000) { // within 4 hours
      return t.file;
    }
  }

  // Fallback: any transcript within 4 hours
  transcriptFiles.sort((a, b) => Math.abs(a.ts - renderTs) - Math.abs(b.ts - renderTs));
  for (const t of transcriptFiles) {
    if (Math.abs(t.ts - renderTs) < 14400000) {
      return t.file;
    }
  }

  return null;
}

function findAudioForTranscript(transcriptFile: string): string | null {
  // Extract timestamp from transcript filename
  const ts = transcriptFile.replace("transcript-", "").replace(".json", "");
  const audioFile = `audio-${ts}.mp3`;
  if (fs.existsSync(path.join(PUBLIC_DIR, audioFile))) return audioFile;

  // Search for any audio file close to this timestamp
  const audios = fs.readdirSync(PUBLIC_DIR)
    .filter(f => f.startsWith("audio-") && f.endsWith(".mp3"))
    .map(f => ({
      file: f,
      ts: parseInt(f.replace("audio-", "").replace(".mp3", ""), 10),
    }));

  const transcriptTs = parseInt(ts, 10);
  const closest = audios.reduce((prev, curr) =>
    Math.abs(curr.ts - transcriptTs) < Math.abs(prev.ts - transcriptTs) ? curr : prev
  );
  if (closest && Math.abs(closest.ts - transcriptTs) < 3600000) return closest.file;
  return null;
}

function extractThumbnail(videoPath: string, renderId: string): string | null {
  try {
    if (!fs.existsSync(THUMBS_DIR)) fs.mkdirSync(THUMBS_DIR, { recursive: true });
    const thumbName = `thumb-${renderId}.jpg`;
    const thumbPath = path.join(THUMBS_DIR, thumbName);

    execSync(
      `ffmpeg -y -i "${videoPath}" -vf "select=eq(n\\,30)" -frames:v 1 -q:v 2 "${thumbPath}"`,
      { stdio: "pipe", timeout: 30000 }
    );

    if (fs.existsSync(thumbPath)) {
      return `thumbs/${thumbName}`;
    }
  } catch (e) {
    // Thumbnail extraction failed, continue without it
  }
  return null;
}

function getVideoDuration(videoPath: string): number {
  try {
    const output = execSync(
      `ffprobe -v quiet -show_entries format=duration -of csv=p=0 "${videoPath}"`,
      { encoding: "utf-8" }
    );
    const seconds = parseFloat(output.trim());
    if (!isNaN(seconds)) return Math.round(seconds * 30);
  } catch {}
  return 300;
}

async function main() {
  console.log("🎬 Starting render backfill...\n");

  const renders = fs.readdirSync(PUBLIC_DIR)
    .filter(f => f.startsWith("render-") && f.endsWith(".mp4"))
    .map(f => {
      const tsStr = f.replace("render-", "").replace(".mp4", "");
      const renderTs = parseInt(tsStr, 10);
      return { file: f, ts: renderTs };
    })
    .sort((a, b) => b.ts - a.ts);

  console.log(`Found ${renders.length} render files.\n`);

  const drafts = readDrafts();
  console.log(`Found ${drafts.size} drafts for cross-referencing.\n`);

  const entries: RenderEntry[] = [];

  for (const render of renders) {
    const { file, ts } = render;
    const renderId = `backfill-${ts}`;
    const videoPath = path.join(PUBLIC_DIR, file);
    const renderedAt = new Date(ts).toISOString();

    // Try to find matching transcript and audio
    const transcriptFile = findTranscriptForRender(ts, drafts);
    const audioFile = transcriptFile ? findAudioForTranscript(transcriptFile) : null;

    // Try to read stylePreset from props file if it exists
    let stylePreset: string | null = null;
    const propsFile = path.join(PUBLIC_DIR, `render-props-${renderId}.json`);
    if (fs.existsSync(propsFile)) {
      try {
        const props = JSON.parse(fs.readFileSync(propsFile, "utf-8"));
        stylePreset = props.stylePreset || null;
      } catch {}
    } else {
      // Try generic props file
      const genericProps = path.join(PUBLIC_DIR, "render-props.json");
      if (fs.existsSync(genericProps)) {
        try {
          const props = JSON.parse(fs.readFileSync(genericProps, "utf-8"));
          if (props.transcriptFile === transcriptFile) {
            stylePreset = props.stylePreset || null;
          }
        } catch {}
      }
    }

    // Extract thumbnail
    console.log(`Extracting thumbnail for ${file}...`);
    const thumbnailFile = extractThumbnail(videoPath, renderId);

    const durationInFrames = getVideoDuration(videoPath);

    const entry: RenderEntry = {
      renderId,
      videoFile: file,
      videoUrl: `/${file}`,
      audioFile,
      transcriptFile,
      stylePreset,
      durationInFrames,
      renderedAt,
      thumbnailFile,
      title: null,
      notes: null,
      tags: [],
      rating: null,
    };

    entries.push(entry);
    console.log(`  ✓ ${file} → ${transcriptFile || "(no transcript)"} → ${audioFile || "(no audio)"} ${thumbnailFile ? "✓ thumb" : ""}`);
  }

  if (!fs.existsSync(RENDERS_DIR)) fs.mkdirSync(RENDERS_DIR, { recursive: true });
  fs.writeFileSync(INDEX_FILE, JSON.stringify(entries, null, 2));

  const withThumb = entries.filter(e => e.thumbnailFile).length;
  const withTranscript = entries.filter(e => e.transcriptFile).length;
  const withAudio = entries.filter(e => e.audioFile).length;

  console.log(`\n✅ Backfill complete!`);
  console.log(`   ${entries.length} renders indexed`);
  console.log(`   ${withTranscript} matched with transcript`);
  console.log(`   ${withAudio} matched with audio`);
  console.log(`   ${withThumb} thumbnails extracted`);
  console.log(`\nIndex written to: ${INDEX_FILE}`);
}

main().catch(console.error);
