import { Composition } from "remotion";
import { JupiterRace } from "./JupiterRace";
import { DURATION, FPS } from "./shots";

export const RemotionRoot: React.FC = () => {
  return <Composition id="JupiterRace" component={JupiterRace} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />;
};
