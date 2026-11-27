import React from "react";
import { Composition, Folder } from "remotion";
import "./fonts";
import { Promo } from "./Promo";
import { HookScene } from "./scenes/HookScene";
import { RewardScene } from "./scenes/RewardScene";
import { AppScene } from "./scenes/AppScene";
import { HowScene } from "./scenes/HowScene";
import { TrustScene } from "./scenes/TrustScene";
import { CtaScene } from "./scenes/CtaScene";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="Promo" component={Promo} width={1080} height={1920} fps={30} durationInFrames={885} />
      <Folder name="Promo-Scenes">
        <Composition id="Hook" component={HookScene} width={1080} height={1920} fps={30} durationInFrames={120} />
        <Composition id="Reward" component={RewardScene} width={1080} height={1920} fps={30} durationInFrames={120} />
        <Composition id="App" component={AppScene} width={1080} height={1920} fps={30} durationInFrames={210} />
        <Composition id="How" component={HowScene} width={1080} height={1920} fps={30} durationInFrames={210} />
        <Composition id="Trust" component={TrustScene} width={1080} height={1920} fps={30} durationInFrames={150} />
        <Composition id="CTA" component={CtaScene} width={1080} height={1920} fps={30} durationInFrames={150} />
      </Folder>
    </>
  );
};
