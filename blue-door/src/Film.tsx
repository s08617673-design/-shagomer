import React from "react";
import { AbsoluteFill, Sequence, Series, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { BODY } from "./fonts";
import { S1 } from "./scenes/S1";
import { S2 } from "./scenes/S2";
import { S3 } from "./scenes/S3";
import { S4 } from "./scenes/S4";
import { S5 } from "./scenes/S5";
import { S6 } from "./scenes/S6";
import { S7 } from "./scenes/S7";
import { k, LINES, SCENES } from "./util";

const ORDER: [string, React.FC][] = [["s1", S1], ["s2", S2], ["s3", S3], ["s4", S4], ["s5", S5], ["s6", S6], ["s7", S7]];
export const TOTAL = ORDER.reduce((n, [id]) => n + SCENES[id].dur, 0);

/** All scenes back to back (picture only). */
export const Picture: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <Series>
      {ORDER.map(([id, C]) => (
        <Series.Sequence key={id} name={id} durationInFrames={Math.round(SCENES[id].dur * fps)}>
          <C />
        </Series.Sequence>
      ))}
    </Series>
  );
};

/** Voiceover lines + music/effects bed. `until` (seconds on the film timeline) cuts the sound for shorts. */
export const Sound: React.FC<{ until?: number }> = ({ until = TOTAL }) => {
  const { fps } = useVideoConfig();
  return (
    <>
      <Sequence layout="none" durationInFrames={Math.round(until * fps)} name="Music and effects">
        <Audio
          src={staticFile("audio/bed.m4a")}
          volume={(f) => 0.85 * k(f / fps, [until - 0.5, until], [1, 0])}
        />
      </Sequence>
      {Object.entries(LINES).map(([id, ln]) => {
        const at = SCENES[ln.scene].start + ln.start;
        if (at + ln.dur > until) return null;
        return (
          <Sequence key={id} layout="none" from={Math.round(at * fps)} durationInFrames={Math.ceil((ln.dur + 0.2) * fps)} name={id}>
            <Audio src={staticFile(`vo/${id}.wav`)} volume={1} />
          </Sequence>
        );
      })}
    </>
  );
};

/** Burned-in subtitles of the voiceover. */
export const Captions: React.FC<{ size?: number; bottom?: number; maxWidth?: number }> = ({ size = 46, bottom = 64, maxWidth = 1500 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const T = frame / fps;
  const cur = Object.values(LINES).find((ln) => {
    const at = SCENES[ln.scene].start + ln.start;
    return T >= at - 0.1 && T <= at + ln.dur + 0.3;
  });
  if (!cur) return null;
  const at = SCENES[cur.scene].start + cur.start;
  const spoken = cur.who !== "N";
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: bottom }}>
      <div
        style={{
          fontFamily: BODY,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.25,
          color: spoken ? "#ffe9a8" : "#ffffff",
          fontStyle: spoken ? "italic" : "normal",
          textAlign: "center",
          maxWidth,
          padding: "12px 30px",
          borderRadius: 18,
          background: "rgba(5, 9, 22, 0.62)",
          opacity: Math.min(k(T, [at - 0.1, at + 0.12], [0, 1]), k(T, [at + cur.dur + 0.1, at + cur.dur + 0.3], [1, 0])),
        }}
      >
        {cur.text}
      </div>
    </AbsoluteFill>
  );
};

export const Film: React.FC<{ captions?: boolean }> = ({ captions = true }) => (
  <AbsoluteFill style={{ background: "#04060f" }}>
    <Picture />
    <Sound />
    {captions ? <Captions /> : null}
  </AbsoluteFill>
);
