import { spring, useCurrentFrame, useVideoConfig } from "remotion";

export const gentleSpring = { damping: 18, stiffness: 80, mass: 1 };
export const snappySpring = { damping: 22, stiffness: 200 };

export function useLineProgress(delay = 0, durationFrames = 60) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: frame - delay,
    fps,
    config: gentleSpring,
    durationRestThreshold: 0.001,
  });
}

export function useFadeIn(delay = 0) {
  const frame = useCurrentFrame();
  return Math.min(1, Math.max(0, (frame - delay) / 20));
}

export function useSpringProgress(
  delay = 0,
  config: { damping: number; stiffness: number; mass?: number } = gentleSpring,
) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: frame - delay,
    fps,
    config,
    durationRestThreshold: 0.001,
  });
}
