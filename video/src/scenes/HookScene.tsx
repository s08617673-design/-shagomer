import React from "react";
import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  interpolateColors,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio } from "@remotion/media";
import { Ring } from "../components/Ring";
import { body, display, fmt } from "../fonts";

/** Сцена 1: кольцо заполняется, счётчик доходит до 10 000, выпадает «+1 балл». */
export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();

  const steps = interpolate(frame, [8, 86], [0, 10000], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.33, 0, 0.15, 1),
  });
  const ringColor = interpolateColors(frame, [84, 92], ["#ffffff", "#ffd27a"]);

  return (
    <AbsoluteFill
      name="Hook"
      style={{
        background: "linear-gradient(160deg, #1f8a4c 0%, #0f5a3a 55%, #0b3a25 100%)",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: body,
        color: "white",
      }}
    >
      <Interactive.Div
        name="Glow"
        style={{
          position: "absolute",
          width: 1100,
          height: 1100,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,210,122,0.28) 0%, rgba(255,210,122,0) 62%)",
          opacity: interpolate(frame, [84, 100], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      />

      <Interactive.Div
        name="Headline"
        style={{
          position: "absolute",
          top: 230,
          width: 920,
          fontFamily: display,
          fontWeight: 800,
          fontSize: 88,
          lineHeight: 1.12,
          letterSpacing: "-0.02em",
          textAlign: "center",
          opacity: interpolate(frame, [0, 14], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [0, 18], ["0px 40px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        Ходите
        <br />
        каждый день?
      </Interactive.Div>

      <Interactive.Div
        name="Ring"
        style={{
          marginTop: 60,
          scale: interpolate(frame, [0, 20, 84, 92, 104], [0.85, 1, 1, 1.07, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
            output: "perceptual-scale",
          }),
          opacity: interpolate(frame, [0, 12], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <Ring size={720} stroke={46} progress={steps / 10000} color={ringColor} track="rgba(255,255,255,0.16)">
          <div
            style={{
              fontFamily: display,
              fontWeight: 800,
              fontSize: 132,
              letterSpacing: "-0.03em",
              fontVariantNumeric: "tabular-nums",
              color: ringColor,
            }}
          >
            {fmt(steps)}
          </div>
          <div style={{ fontSize: 56, fontWeight: 600, opacity: 0.85, marginTop: 4 }}>шагов</div>
        </Ring>
      </Interactive.Div>

      <Interactive.Div
        name="Point pill"
        style={{
          position: "absolute",
          top: 1540,
          paddingTop: 26,
          paddingBottom: 26,
          paddingLeft: 64,
          paddingRight: 64,
          borderRadius: 999,
          backgroundColor: "#ffd27a",
          color: "#2b1d03",
          fontFamily: display,
          fontWeight: 800,
          fontSize: 76,
          boxShadow: "0 24px 60px rgba(0,0,0,0.28)",
          scale: interpolate(frame, [90, 106], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 12 }),
            output: "perceptual-scale",
          }),
        }}
      >
        +1 балл
      </Interactive.Div>

      <Audio name="Ding" src={staticFile("ding.wav")} from={86} volume={0.55} />
    </AbsoluteFill>
  );
};
