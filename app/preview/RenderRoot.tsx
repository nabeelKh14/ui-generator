import React from "react";
import { registerRoot, Composition } from "remotion";
import { GeneratedVideo } from "./GeneratedVideo";

export const RenderRoot: React.FC = () => {
  return (
    <Composition
      id="GeneratedVideo"
      component={GeneratedVideo}
      durationInFrames={6396} // Default fallback, but dynamically set by CLI
      calculateMetadata={async ({ props }) => {
        // If durationInFrames is passed via props (from our node script), use it
        const duration = (props as any).durationInFrames || 6396;
        return {
          durationInFrames: duration,
        };
      }}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{
        audioFile: "",
        transcriptFile: "",
      }}
    />
  );
};

registerRoot(() => <RenderRoot />);