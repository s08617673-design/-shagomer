import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { TransitionSeries, springTiming } from "@remotion/transitions";
import { slide } from "@remotion/transitions/slide";
import { fade } from "@remotion/transitions/fade";
import { HookScene } from "./scenes/HookScene";
import { RewardScene } from "./scenes/RewardScene";
import { AppScene } from "./scenes/AppScene";
import { HowScene } from "./scenes/HowScene";
import { TrustScene } from "./scenes/TrustScene";
import { CtaScene } from "./scenes/CtaScene";

// 120 + 120 + 210 + 210 + 150 + 150 − 5 × 15 (переходы) = 885 кадров ≈ 29,5 с
export const Promo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b3a25" }}>
      <TransitionSeries>
        <TransitionSeries.Sequence name="Hook" durationInFrames={120}>
          <HookScene />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: 15 })}
        />
        <TransitionSeries.Sequence name="Reward" durationInFrames={120}>
          <RewardScene />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: 15 })}
        />
        <TransitionSeries.Sequence name="App" durationInFrames={210}>
          <AppScene />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-bottom" })}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: 15 })}
        />
        <TransitionSeries.Sequence name="How" durationInFrames={210}>
          <HowScene />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slide({ direction: "from-right" })}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: 15 })}
        />
        <TransitionSeries.Sequence name="Trust" durationInFrames={150}>
          <TrustScene />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={springTiming({ config: { damping: 200 }, durationInFrames: 15 })}
        />
        <TransitionSeries.Sequence name="CTA" durationInFrames={150}>
          <CtaScene />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <Audio name="Music" src={staticFile("music.wav")} volume={0.38} />
      <Audio name="Whoosh 1" src={staticFile("whoosh.wav")} from={100} volume={0.4} />
      <Audio name="Whoosh 2" src={staticFile("whoosh.wav")} from={205} volume={0.4} />
      <Audio name="Whoosh 3" src={staticFile("whoosh.wav")} from={400} volume={0.4} />
      <Audio name="Whoosh 4" src={staticFile("whoosh.wav")} from={595} volume={0.4} />
      <Audio name="Whoosh 5" src={staticFile("whoosh.wav")} from={730} volume={0.25} />
    </AbsoluteFill>
  );
};
