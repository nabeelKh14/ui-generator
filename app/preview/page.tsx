import Link from "next/link";
import { PlayerWrapper } from "./PlayerWrapper";
import { RenderButton } from "./RenderButton";
import { VideoDropdown } from "./VideoDropdown";
import { StyleSelector } from "./StyleSelector";

export default async function Preview({ searchParams }: { searchParams: Promise<{ audio?: string; transcript?: string; style?: string }> }) {
  const params = await searchParams;
  const audio = params.audio;
  const transcript = params.transcript;
  const style = params.style || "taste";

  return (
    <div className="min-h-screen bg-[#08080a] text-[#eae8e0] font-mono flex flex-col items-center">
      <div className="w-full border-b border-[#252530] p-4 flex justify-between items-center bg-[#0e0e11]">
        <h1 className="text-xl font-bold tracking-widest uppercase text-[#f2c441]">Video Director Preview</h1>
        <div className="flex gap-4">
          <Link href="/">
            <button className="px-4 py-1.5 border border-[#35353f] rounded text-[#98968f] hover:text-[#eae8e0] hover:border-[#eae8e0] text-xs transition-colors">
              ← BACK TO PIPELINE
            </button>
          </Link>
          {audio && transcript && (
            <RenderButton audioFile={audio} transcriptFile={transcript} />
          )}
        </div>
      </div>

      <div className="flex w-full flex-1 overflow-hidden">
        {/* Left Sidebar: Video Editor / Timeline */}
        <div className="w-1/3 max-w-sm border-r border-[#252530] bg-[#0e0e11] p-4 flex flex-col gap-4 overflow-y-auto">
          <h2 className="text-xs tracking-[2px] text-[#58565e] uppercase">Scene Editor</h2>
          <VideoDropdown />
          
          <div className="flex-1 mt-4">
            {audio && transcript ? (
              <div className="flex flex-col gap-3">
                <div className="p-3 border border-[#35353f] bg-[#15151a] rounded">
                  <div className="text-[10px] text-[#58565e] uppercase mb-1">Global Style</div>
                  <div className="text-xs">Theme: {style.charAt(0).toUpperCase() + style.slice(1)}</div>
                </div>
                <div className="p-3 border border-[#35353f] bg-[#15151a] rounded">
                  <div className="text-[10px] text-[#58565e] uppercase mb-1">Active Assets</div>
                  <div className="text-xs text-[#6aaef0] truncate">Audio: {audio}</div>
                  <div className="text-xs text-[#6aaef0] truncate">Data: {transcript}</div>
                </div>
                <div className="p-3 border border-[#f2c441] bg-[rgba(242,196,65,0.05)] rounded mt-4">
                  <div className="text-[10px] text-[#f2c441] uppercase mb-2 font-bold tracking-wider">Scene by Scene Control</div>
                  <p className="text-[10px] leading-relaxed text-[#98968f]">
                    The video is autonomously orchestrated via @remotion/transitions, @remotion/skia, and @react-three/fiber. To edit individual scenes, modify the generated code in `app/preview/GeneratedVideo.tsx` or re-run the pipeline with specific style cues in the prompt.
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-[#58565e] text-xs">Select a video to edit scenes.</div>
            )}
          </div>
        </div>

        {/* Right Side: Player */}
        <div className="flex-1 p-8 flex flex-col items-center justify-center bg-[#08080a]">
          {audio && transcript ? (
            <div className="w-full max-w-4xl shadow-2xl shadow-[#f2c441]/5 border border-[#35353f] rounded overflow-hidden">
               <PlayerWrapper audioFile={audio} transcriptFile={transcript} style={style} />
            </div>
          ) : (
            <div className="aspect-video w-full max-w-3xl border border-dashed border-[#35353f] rounded-xl mb-8 flex items-center justify-center text-[#58565e]">
              Awaiting video output...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}