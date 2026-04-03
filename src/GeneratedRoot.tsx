import { registerRoot, Composition, getInputProps } from "remotion";
import { GeneratedVideo } from "../ui-generator/app/preview/GeneratedVideo";

export const RemotionGeneratedRoot: React.FC = () => {
  const inputProps = getInputProps() as any;
  const duration = inputProps?.durationInFrames ?? 900;

  return (
    <>
      <Composition
        id="GeneratedVideo"
        component={GeneratedVideo}
        durationInFrames={duration}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          audioFile: "",
          transcriptFile: ""
        }}
      />
    </>
  );
};

registerRoot(RemotionGeneratedRoot);
