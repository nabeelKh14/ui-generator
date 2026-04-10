import React from "react";
import { AbsoluteFill, Composition } from "remotion";

const SimpleTest: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <div style={{ color: "#fff", fontSize: 48 }}>Hello World</div>
    </AbsoluteFill>
  );
};

export const TestRoot = () => (
  <Composition
    id="TestVideo"
    component={SimpleTest}
    durationInFrames={60}
    fps={30}
    width={1920}
    height={1080}
  />
);

export default TestRoot;
