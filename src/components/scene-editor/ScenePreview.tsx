'use client';

import React, { useRef, useEffect, useState } from 'react';
import type { 
  EditableCinematicInfographicSpec, 
  TranscriptWord,
  EditableScenePlan 
} from '../../types/scene-editor';

interface ScenePreviewProps {
  mode: 'full' | 'scene';
  audioFile: string;
  selectedSceneId: string | null;
  spec: EditableCinematicInfographicSpec;
  transcript: TranscriptWord[];
}

export const ScenePreview: React.FC<ScenePreviewProps> = ({
  mode,
  audioFile,
  selectedSceneId,
  spec,
  transcript,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const selectedScene = selectedSceneId
    ? spec.scenes.find(s => s.scene_id === selectedSceneId)
    : null;

  const effectiveStartTime = mode === 'scene' && selectedScene
    ? selectedScene.start_time
    : 0;

  const effectiveDuration = mode === 'scene' && selectedScene
    ? selectedScene.duration
    : spec.scenes.length > 0
      ? spec.scenes[spec.scenes.length - 1].end_time
      : 0;

  const getCurrentScene = (time: number): EditableScenePlan | null => {
    for (const scene of spec.scenes) {
      if (time >= scene.start_time && time < scene.end_time) {
        return scene;
      }
    }
    return null;
  };

  const currentScene = getCurrentScene(currentTime + effectiveStartTime);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const time = videoRef.current.currentTime;
      setCurrentTime(time);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (time: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="scene-preview">
      {/* Video Player Area */}
      <div className="preview-viewport">
        <div className="video-container">
          {audioFile ? (
            <video
              ref={videoRef}
              src={`/${audioFile}`}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
            />
          ) : (
            <div className="no-audio">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
              <p>No audio generated yet</p>
            </div>
          )}
        </div>

        {/* Scene Overlay */}
        {currentScene && (
          <div className="scene-overlay">
            <div className="scene-badge">
              <span className="scene-number">
                Scene {currentScene.scene_id.split('_').pop() || currentScene.scene_id}
              </span>
              <span className="scene-type">{currentScene.narrative_job}</span>
            </div>
          </div>
        )}
      </div>

      {/* Preview Controls */}
      <div className="preview-controls">
        <div className="controls-left">
          <button className="play-btn" onClick={togglePlay}>
            {isPlaying ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="4" width="4" height="16" />
                <rect x="14" y="4" width="4" height="16" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5,3 19,12 5,21" />
              </svg>
            )}
          </button>

          <div className="time-display">
            <span className="current-time">{formatTime(currentTime)}</span>
            <span className="separator">/</span>
            <span className="total-time">{formatTime(effectiveDuration)}</span>
          </div>
        </div>

        <div className="controls-center">
          {/* Scene Timeline Scrubber */}
          <div className="timeline-scrubber">
            {spec.scenes.map((scene) => {
              const startPercent = (scene.start_time / effectiveDuration) * 100;
              const widthPercent = (scene.duration / effectiveDuration) * 100;
              const isActive = currentTime + effectiveStartTime >= scene.start_time 
                && currentTime + effectiveStartTime < scene.end_time;
              
              return (
                <div
                  key={scene.scene_id}
                  className={`scrubber-segment ${isActive ? 'active' : ''}`}
                  style={{
                    left: `${startPercent}%`,
                    width: `${widthPercent}%`,
                  }}
                  onClick={() => handleSeek(scene.start_time - effectiveStartTime)}
                />
              );
            })}
            <div
              className="scrubber-progress"
              style={{ width: `${(currentTime / effectiveDuration) * 100}%` }}
            />
          </div>
        </div>

        <div className="controls-right">
          {mode === 'scene' && selectedScene && (
            <div className="scene-info-badge">
              <span className="badge-label">Scene Mode</span>
              <span className="badge-value">{selectedScene.duration}s</span>
            </div>
          )}
        </div>
      </div>

      {/* Scene Transcript Preview */}
      <div className="transcript-preview">
        <h4>Transcript</h4>
        <div className="transcript-content">
          {transcript.length > 0 ? (
            transcript
              .filter(w => {
                const time = w.start;
                return mode === 'scene' && selectedScene
                  ? time >= selectedScene.start_time && time <= selectedScene.end_time
                  : true;
              })
              .slice(0, 10)
              .map((word, i) => (
                <span
                  key={i}
                  className={`transcript-word ${
                    currentTime + effectiveStartTime >= word.start 
                      && currentTime + effectiveStartTime <= word.end 
                      ? 'active' : ''
                  }`}
                >
                  {word.text}{' '}
                </span>
              ))
          ) : (
            <span className="no-transcript">No transcript available</span>
          )}
        </div>
      </div>

      <style jsx>{`
        .scene-preview {
          display: flex;
          flex-direction: column;
          height: 100%;
          background: #0c0c0f;
        }

        .preview-viewport {
          flex: 1;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #000;
        }

        .video-container {
          max-width: 100%;
          max-height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .video-container video {
          max-width: 100%;
          max-height: 100%;
        }

        .no-audio {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
          color: #52525b;
        }

        .no-audio p {
          margin: 0;
          font-size: 14px;
        }

        .scene-overlay {
          position: absolute;
          top: 16px;
          left: 16px;
        }

        .scene-badge {
          display: flex;
          gap: 8px;
          padding: 8px 12px;
          background: rgba(0, 0, 0, 0.7);
          backdrop-filter: blur(8px);
          border-radius: 8px;
        }

        .scene-number {
          font-weight: 600;
          color: #3b82f6;
        }

        .scene-type {
          color: #a1a1aa;
          text-transform: capitalize;
        }

        .preview-controls {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 12px 16px;
          background: #141418;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
        }

        .controls-left,
        .controls-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .controls-center {
          flex: 1;
        }

        .play-btn {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #3b82f6;
          border: none;
          border-radius: 50%;
          color: #fff;
          cursor: pointer;
          transition: all 0.2s;
        }

        .play-btn:hover {
          background: #2563eb;
        }

        .time-display {
          display: flex;
          gap: 4px;
          font-size: 13px;
          font-family: 'Monaco', 'Menlo', monospace;
        }

        .current-time {
          color: #fafafa;
        }

        .separator {
          color: #52525b;
        }

        .total-time {
          color: #8e8e93;
        }

        .timeline-scrubber {
          position: relative;
          height: 24px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 4px;
          cursor: pointer;
        }

        .scrubber-segment {
          position: absolute;
          top: 0;
          height: 100%;
          background: rgba(255, 255, 255, 0.05);
          border-right: 1px solid rgba(255, 255, 255, 0.1);
          transition: background 0.2s;
        }

        .scrubber-segment:hover {
          background: rgba(59, 130, 246, 0.2);
        }

        .scrubber-segment.active {
          background: rgba(59, 130, 246, 0.15);
        }

        .scrubber-progress {
          position: absolute;
          top: 0;
          left: 0;
          height: 100%;
          background: rgba(59, 130, 246, 0.5);
          pointer-events: none;
        }

        .scene-info-badge {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 2px;
        }

        .badge-label {
          font-size: 10px;
          color: #8e8e93;
          text-transform: uppercase;
        }

        .badge-value {
          font-size: 14px;
          font-weight: 600;
          color: #3b82f6;
        }

        .transcript-preview {
          padding: 12px 16px;
          background: #0c0c0f;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
        }

        .transcript-preview h4 {
          margin: 0 0 8px 0;
          font-size: 11px;
          font-weight: 600;
          color: #8e8e93;
          text-transform: uppercase;
        }

        .transcript-content {
          font-size: 14px;
          line-height: 1.6;
          color: #71717a;
          max-height: 60px;
          overflow: hidden;
        }

        .transcript-word {
          transition: color 0.2s;
        }

        .transcript-word.active {
          color: #fafafa;
          font-weight: 500;
        }

        .no-transcript {
          font-style: italic;
        }
      `}</style>
    </div>
  );
};

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
