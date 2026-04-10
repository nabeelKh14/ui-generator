"use client";

import { useState } from 'react';

export function RenderButton({ audioFile, transcriptFile }: { audioFile?: string; transcriptFile?: string }) {
  const [rendering, setRendering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  const handleRender = async () => {
    if (!audioFile || !transcriptFile) return;

    setRendering(true);
    setError(null);
    setDone(false);
    setVideoUrl(null);

    try {
      const response = await fetch('/api/render-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioFile, transcriptFile }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to render video');
      }

      setDone(true);
      setVideoUrl(data.videoUrl);

      setTimeout(() => {
        const link = document.createElement('a');
        link.href = data.videoUrl;
        link.download = data.videoUrl.split('/').pop() || 'video.mp4';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }, 500);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setRendering(false);
    }
  };

  return (
    <div className="flex flex-col items-end w-full max-w-md">
      {error && (
        <div className="text-red-500 text-sm mb-2 w-full bg-red-50 p-3 rounded-lg border border-red-100">{error}</div>
      )}

      {rendering && (
        <div className="text-sm text-gray-500 mb-3 flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Rendering video... (this may take a few minutes)
        </div>
      )}

      {done && videoUrl && (
        <div className="text-sm text-green-600 mb-3 font-medium">
          Render complete!{' '}
          <a
            href={videoUrl}
            download={videoUrl.split('/').pop() || 'video.mp4'}
            className="text-blue-600 hover:text-blue-800 underline"
          >
            Download Video
          </a>
        </div>
      )}

      <button
        onClick={handleRender}
        disabled={rendering || !audioFile || !transcriptFile}
        className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
      >
        {rendering ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Rendering...
          </>
        ) : (
          'Render & Download Video'
        )}
      </button>
    </div>
  );
}
