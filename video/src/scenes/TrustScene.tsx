import React from "react";
import { AbsoluteFill, Easing, Interactive, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { body, display } from "../fonts";

const Check: React.FC = () => (
  <div
    style={{
      flexShrink: 0,
      width: 84,
      height: 84,
      borderRadius: "50%",
      backgroundColor: "#ffd27a",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    <svg width={46} height={46} viewBox="0 0 24 24">
      <path d="M4 12.5l5 5L20 6.5" fill="none" stroke="#2b1d03" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);

/** Сцена 5: безопасность и честность. */
export const TrustScene: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      name="Trust"
      style={{
        background: "linear-gradient(170deg, #1f8a4c 0%, #0f5a3a 60%, #0b3a25 100%)",
        alignItems: "center",
        fontFamily: body,
        color: "white",
      }}
    >
      <Interactive.Div
        name="Title"
        style={{
          position: "absolute",
          top: 300,
          textAlign: "center",
          fontFamily: display,
          fontWeight: 800,
          fontSize: 88,
          lineHeight: 1.12,
          letterSpacing: "-0.02em",
          opacity: interpolate(frame, [4, 16], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        Честно
        <br />и безопасно
      </Interactive.Div>

      <Interactive.Div
        name="Item 1"
        style={{
          position: "absolute",
          top: 640,
          width: 900,
          display: "flex",
          alignItems: "center",
          gap: 36,
          fontSize: 54,
          fontWeight: 700,
          lineHeight: 1.2,
          opacity: interpolate(frame, [18, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [18, 36], ["-80px 0px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        <Check />
        Без рекламы
      </Interactive.Div>

      <Interactive.Div
        name="Item 2"
        style={{
          position: "absolute",
          top: 820,
          width: 900,
          display: "flex",
          alignItems: "center",
          gap: 36,
          fontSize: 54,
          fontWeight: 700,
          lineHeight: 1.2,
          opacity: interpolate(frame, [34, 44], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [34, 52], ["-80px 0px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        <Check />
        Нет доступа к контактам, фото и геолокации
      </Interactive.Div>

      <Interactive.Div
        name="Item 3"
        style={{
          position: "absolute",
          top: 1060,
          width: 900,
          display: "flex",
          alignItems: "center",
          gap: 36,
          fontSize: 54,
          fontWeight: 700,
          lineHeight: 1.2,
          opacity: interpolate(frame, [50, 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [50, 68], ["-80px 0px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        <Check />
        Открытый исходный код
      </Interactive.Div>

      <Interactive.Div
        name="Item 4"
        style={{
          position: "absolute",
          top: 1240,
          width: 900,
          display: "flex",
          alignItems: "center",
          gap: 36,
          fontSize: 54,
          fontWeight: 700,
          lineHeight: 1.2,
          opacity: interpolate(frame, [66, 76], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [66, 84], ["-80px 0px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        <Check />
        На русском и узбекском
      </Interactive.Div>

      <Audio name="Tick 1" src={staticFile("pop.wav")} from={19} volume={0.3} />
      <Audio name="Tick 2" src={staticFile("pop.wav")} from={35} volume={0.3} />
      <Audio name="Tick 3" src={staticFile("pop.wav")} from={51} volume={0.3} />
      <Audio name="Tick 4" src={staticFile("pop.wav")} from={67} volume={0.3} />
    </AbsoluteFill>
  );
};
