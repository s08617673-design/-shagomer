import React from "react";
import { Composition, Still } from "remotion";
import "./fonts";
import { S1 } from "./scenes/S1";
import { S2 } from "./scenes/S2";
import { S3 } from "./scenes/S3";
import { S4 } from "./scenes/S4";
import { S5 } from "./scenes/S5";
import { S6 } from "./scenes/S6";
import { S7 } from "./scenes/S7";
import { SCENES } from "./util";
import { Film, TOTAL } from "./Film";
import { Short, SHORT1, SHORT2 } from "./Shorts";
import { Thumb } from "./Thumb";

const sc = (id: string, C: React.FC) => (
  <Composition id={id} component={C} width={1920} height={1080} fps={30} durationInFrames={Math.round(SCENES[id.toLowerCase()].dur * 30)} />
);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="BlueDoor" component={Film} width={1920} height={1080} fps={30} durationInFrames={Math.round(TOTAL * 30)} defaultProps={{ captions: true }} />
    <Composition
      id="Short1"
      component={Short}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={Math.round((SHORT1.end - SHORT1.start + SHORT1.tail) * 30)}
      defaultProps={{ start: SHORT1.start, end: SHORT1.end, hook: "Every night at 3:07, the blue door knocks.", stamp: "1974" }}
    />
    <Composition
      id="Short2"
      component={Short}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={Math.round((SHORT2.end - SHORT2.start + SHORT2.tail) * 30)}
      defaultProps={{ start: SHORT2.start, end: SHORT2.end, hook: "Two friends. Two letters. 50 years." }}
    />
    <Still id="Thumbnail" component={Thumb} width={1280} height={720} />
    {sc("S1", S1)}
    {sc("S2", S2)}
    {sc("S3", S3)}
    {sc("S4", S4)}
    {sc("S5", S5)}
    {sc("S6", S6)}
    {sc("S7", S7)}
  </>
);
