import Link from "next/link";
import { VoxPlayerWrapper } from "../preview/VoxPlayerWrapper";

export default async function VoxPreview({
  searchParams,
}: {
  searchParams: Promise<{ audio?: string; transcript?: string }>;
}) {
  const params = await searchParams;
  const audio = params.audio;
  const transcript = params.transcript;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#ffffff] font-sans">
      <div className="w-full border-b border-[#1a1a1a] p-6 flex justify-between items-center bg-[#0f0f0f]">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-[#ff3b30] rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">V</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">VOX STUDIO</h1>
            <p className="text-[#8e8e93] text-sm">
              Professional Video Generator
            </p>
          </div>
        </div>
        <div className="flex gap-4">
          <Link href="/">
            <button className="px-6 py-2 bg-[#1a1a1a] hover:bg-[#2a2a2a] rounded-lg text-sm font-medium transition-colors">
              ← New Video
            </button>
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-8">
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-2">Preview</h2>
          <p className="text-[#8e8e93]">
            Your Vox-style video is ready to preview
          </p>
        </div>

        <VoxPlayerWrapper audioFile={audio} transcriptFile={transcript} />

        <div className="grid grid-cols-3 gap-4 mt-8">
          <div className="bg-[#141414] p-6 rounded-xl border border-[#1a1a1a]">
            <div className="text-3xl font-bold text-[#ff3b30] mb-2">7</div>
            <div className="text-[#8e8e93] text-sm">Scenes</div>
          </div>
          <div className="bg-[#141414] p-6 rounded-xl border border-[#1a1a1a]">
            <div className="text-3xl font-bold text-[#ffffff] mb-2">~60s</div>
            <div className="text-[#8e8e93] text-sm">Duration</div>
          </div>
          <div className="bg-[#141414] p-6 rounded-xl border border-[#1a1a1a]">
            <div className="text-3xl font-bold text-[#34c759] mb-2">1080p</div>
            <div className="text-[#8e8e93] text-sm">Resolution</div>
          </div>
        </div>

        {audio && transcript && (
          <div className="mt-8 p-6 bg-[#141414] rounded-xl border border-[#1a1a1a]">
            <h3 className="text-lg font-semibold mb-4">Render Video</h3>
            <p className="text-[#8e8e93] mb-4">
              Ready to render your professional Vox-style video. This will
              generate an MP4 file.
            </p>
            <Link
              href={`/preview?audio=${encodeURIComponent(audio)}&transcript=${encodeURIComponent(transcript)}`}
            >
              <button className="px-8 py-3 bg-[#ff3b30] hover:bg-[#e6352b] rounded-lg font-medium transition-colors">
                Go to Full Preview & Render
              </button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
