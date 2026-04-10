"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Video {
  timestamp: string;
  fileName: string;
  url: string;
}

export function VideoDropdown() {
  const router = useRouter();
  const [videos, setVideos] = useState<Video[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/rendered-videos')
      .then(res => res.json())
      .then(data => {
        if (data.videos) setVideos(data.videos);
      })
      .catch(err => console.error('Failed to load videos:', err));
  }, []);

  const handleSelectVideo = (timestamp: string) => {
    setSelectedVideo(timestamp);
    const video = videos.find(v => v.timestamp === timestamp);
    if (video) {
      // Open the video in a new tab for download/preview
      window.open(video.url, '_blank');
    }
  };

  return (
    <div className="mb-6">
      <label className="block text-sm font-semibold text-gray-700 mb-2">
        Existing Rendered Videos
      </label>
      <select
        className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-800 font-sans"
        value={selectedVideo}
        onChange={(e) => handleSelectVideo(e.target.value)}
        disabled={loading}
      >
        <option value="">-- Select a rendered video --</option>
        {videos.map((v) => (
          <option key={v.timestamp} value={v.timestamp}>
            {new Date(Number(v.timestamp)).toLocaleString()} - {v.fileName}
          </option>
        ))}
      </select>
    </div>
  );
}
