"use client";

import { Player } from "@remotion/player";
import dynamic from "next/dynamic";
import { useEffect, useState, useCallback } from "react";

const VoxVideoTemplate = dynamic(
  () => import("./VoxVideoTemplate").then((mod) => mod.GeneratedVideo as any),
  {
    ssr: false,
    loading: () => (
      <div className="w-full aspect-video bg-[#0a0a0a] rounded-xl flex items-center justify-center text-white/50">
        Loading template...
      </div>
    ),
  },
);

export const VoxPlayerWrapper: React.FC<{
  audioFile?: string;
  transcriptFile?: string;
}> = ({ audioFile, transcriptFile }) => {
  const [durationInFrames, setDurationInFrames] = useState<number | null>(null);
  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState<string>("");
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (transcriptFile) {
      fetch(`/${transcriptFile}`)
        .then(async (res) => {
          if (!res.ok) {
            setDurationInFrames(600);
            return null;
          }
          return res.json();
        })
        .then((data) => {
          if (data && Array.isArray(data) && data.length > 0) {
            const lastPhrase = data[data.length - 1];
            setDurationInFrames(Math.ceil(lastPhrase.end * 30) + 90);
          } else {
            setDurationInFrames(600);
          }
        })
        .catch(() => {
          setDurationInFrames(600);
        });
    } else {
      setDurationInFrames(1800);
    }
  }, [transcriptFile]);

  const handleDownload = useCallback(async () => {
    if (!durationInFrames) return;

    setIsRendering(true);
    setRenderProgress("Starting render...");

    try {
      const response = await fetch("/api/render-vox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audioFile: audioFile || "",
          transcriptFile: transcriptFile || "",
          durationInFrames,
        }),
      });

      const data = await response.json();

      if (data.success && data.videoUrl) {
        setRenderProgress("Render complete! Downloading...");

        const link = document.createElement("a");
        link.href = data.videoUrl;
        link.download = `vox-video-${Date.now()}.mp4`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setVideoUrl(data.videoUrl);
        setRenderProgress("Done!");
      } else {
        setRenderProgress(`Error: ${data.error || "Render failed"}`);
      }
    } catch (error: any) {
      setRenderProgress(`Error: ${error.message}`);
    } finally {
      setIsRendering(false);
    }
  }, [audioFile, transcriptFile, durationInFrames]);

  if (durationInFrames === null) {
    return (
      <div className="w-full aspect-video bg-[#0a0a0a] rounded-xl mb-8 flex items-center justify-center text-white/50">
        Loading Vox player...
      </div>
    );
  }

  return (
    <div className="mb-8">
      <div className="w-full aspect-video rounded-xl overflow-hidden border border-gray-800 shadow-2xl bg-black relative">
        <Player
          component={VoxVideoTemplate as any}
          inputProps={{
            audioFile: audioFile || "",
            transcriptFile: transcriptFile || "",
            fps: 30,
            width: 1920,
            height: 1080,
          }}
          durationInFrames={durationInFrames}
          fps={30}
          compositionWidth={1920}
          compositionHeight={1080}
          style={{
            width: "100%",
            height: "100%",
            position: "absolute",
            top: 0,
            left: 0,
          }}
          controls
          acknowledgeRemotionLicense
        />
      </div>

      <div className="mt-4 flex gap-4 items-center">
        <button
          onClick={handleDownload}
          disabled={isRendering}
          className={`px-6 py-3 rounded-lg font-medium transition-all ${
            isRendering
              ? "bg-gray-700 text-gray-400 cursor-not-allowed"
              : "bg-[#ff3b30] hover:bg-[#e6352b] text-white"
          }`}
        >
          {isRendering ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Rendering...
            </span>
          ) : (
            "Download Video"
          )}
        </button>

        {renderProgress && (
          <span className="text-sm text-gray-400">{renderProgress}</span>
        )}

        {videoUrl && !isRendering && (
          <a
            href={videoUrl}
            download
            className="text-sm text-[#34c759] hover:underline"
          >
            Re-download last render
          </a>
        )}
      </div>
    </div>
  );
};
