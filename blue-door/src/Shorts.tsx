import React from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { BODY, HAND, TITLE } from "./fonts";
import { Captions, Picture, Sound } from "./Film";
import { back, C, E, FmtCtx, k, SCENES } from "./util";

export const SHORT1 = { start: 0, end: SCENES.s2.start + E("s2_g") + 0.35, tail: 3.6 };
export const SHORT2 = { start: SCENES.s5.start, end: SCENES.s5.start + SCENES.s5.dur, tail: 2.6 };

/** Vertical 9:16 cut of a stretch of the film, with a hook line on top and an end card. */
export const Short: React.FC<{ start: number; end: number; hook: string; stamp?: string }> = ({ start, end, hook, stamp }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  const cut = end - start;
  const off = -Math.round(start * fps);
  const cutF = Math.round(cut * fps);
  const card = k(T, [cut - 0.05, cut + 0.35], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#070b1a" }}>
      <div style={{ position: "absolute", top: 210, left: 0, width: 1080, height: 1440, overflow: "hidden" }}>
        <FmtCtx.Provider value={{ vw: 810, vh: 1080, vertical: true }}>
          <Sequence durationInFrames={cutF} layout="none">
            <Sequence from={off} layout="none">
              <Picture />
            </Sequence>
          </Sequence>
        </FmtCtx.Provider>
      </div>
      <Sequence durationInFrames={cutF} layout="none">
        <Sequence from={off} layout="none">
          <Sound until={end} />
          <Captions size={50} bottom={330} maxWidth={940} />
        </Sequence>
      </Sequence>
      {/* top band */}
      <AbsoluteFill style={{ height: 210, alignItems: "center", justifyContent: "center", padding: "0 50px" }}>
        <div style={{ fontFamily: BODY, fontWeight: 900, fontSize: 30, letterSpacing: 8, color: C.brass }}>THE BLUE DOOR</div>
        <div style={{ fontFamily: TITLE, fontWeight: 900, fontSize: 50, lineHeight: 1.12, color: C.cream, textAlign: "center", marginTop: 8 }}>{hook}</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 1650, height: 270, alignItems: "center", paddingTop: 34 }}>
        <div style={{ width: 90, height: 6, borderRadius: 3, background: C.door }} />
      </AbsoluteFill>
      {/* end card */}
      {card > 0 ? (
        <AbsoluteFill style={{ background: `rgba(5, 8, 20, ${0.93 * card})`, alignItems: "center", justifyContent: "center" }}>
          <Sequence from={cutF + 9} layout="none">
            <Audio src={staticFile("vo/end_card.wav")} />
          </Sequence>
          <div style={{ opacity: card, scale: String(k(T, [cut, cut + 0.6], [0.85, 1], back)), textAlign: "center" }}>
            {stamp ? (
              <div style={{ fontFamily: HAND, fontWeight: 700, fontSize: 250, color: "#ff7a66", rotate: "-8deg", lineHeight: 1 }}>{stamp}</div>
            ) : null}
            <div style={{ fontFamily: TITLE, fontWeight: 900, fontSize: 92, color: C.cream, lineHeight: 1.1, marginTop: 40 }}>
              Full story
              <br />
              on the channel
            </div>
            <div style={{ width: 120, height: 8, borderRadius: 4, background: C.door, margin: "44px auto 0" }} />
            <div style={{ fontFamily: BODY, fontWeight: 700, fontSize: 44, color: C.brass, letterSpacing: 4, marginTop: 36 }}>THE BLUE DOOR · EP. 1</div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
