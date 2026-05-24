import "./index.css";
import { Composition } from "remotion";
import { FlashblocksChart } from "./compositions/FlashblocksChart";
import { BettingMarketChart } from "./compositions/BettingMarketChart";
import { PlaynanceMetrics } from "./compositions/PlaynanceMetrics";
import { IgamingShare } from "./compositions/IgamingShare";
import { LaunchVideo } from "./LaunchVideo";
import { SaasExplainer } from "./SaasExplainer";
import { VoxVideo } from "./compositions/VoxVideo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="FlashblocksChart"
        component={FlashblocksChart}
        durationInFrames={180}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="BettingMarketChart"
        component={BettingMarketChart}
        durationInFrames={180}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="PlaynanceMetrics"
        component={PlaynanceMetrics}
        durationInFrames={180}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="IgamingShare"
        component={IgamingShare}
        durationInFrames={180}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="LaunchVideo-EN"
        component={LaunchVideo}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ language: "en" as const }}
      />
      <Composition
        id="LaunchVideo-KO"
        component={LaunchVideo}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ language: "ko" as const }}
      />
      <Composition
        id="SaasExplainer"
        component={SaasExplainer}
        durationInFrames={600}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="VoxVideo"
        component={VoxVideo}
        durationInFrames={1800}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
