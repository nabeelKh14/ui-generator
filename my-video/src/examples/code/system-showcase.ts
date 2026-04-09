import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Audio } from "remotion";
import { RemotionExample } from "./";

export const systemShowcaseExample: RemotionExample = {
  id: "system-showcase",
  name: "System Showcase",
  description: "Animated feature showcase with audio",
  durationInFrames: 300,
  fps: 30,
  category: "Animation",
  code: `
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Audio, Sequence } from "remotion";

export const MyAnimation = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const opacity = interpolate(frame, [0, 30], [0, 1]);
  const scale = spring({ frame, fps, config: { damping: 10 } });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", justifyContent: "center", alignItems: "center", color: "#fff", fontFamily: "sans-serif" }}>
      <Audio src="https://remotion.dev/assets/audio/music.mp3" />
      <div style={{ transform: \`scale(\${scale})\`, fontSize: 60, fontWeight: "bold" }}>
        SYSTEM CAPABILITIES
      </div>
      <div style={{ opacity, fontSize: 30, marginTop: 20 }}>
        Showcasing Our Power
      </div>
    </AbsoluteFill>
  );
};
`
};
