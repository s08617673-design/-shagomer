import React from "react";
import { AbsoluteFill, Easing, Img, Interactive, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { body, display } from "../fonts";

/** Сцена 6: иконка, название и призыв скачать. */
export const CtaScene: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      name="CTA"
      style={{
        backgroundColor: "#f3f6f1",
        alignItems: "center",
        fontFamily: body,
        color: "#16211a",
      }}
    >
      <Interactive.Div
        name="Icon"
        style={{
          position: "absolute",
          top: 380,
          width: 320,
          height: 320,
          borderRadius: 76,
          overflow: "hidden",
          boxShadow: "0 36px 80px rgba(15,90,58,0.35)",
          scale: interpolate(frame, [2, 22], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 12 }),
            output: "perceptual-scale",
          }),
        }}
      >
        <Img src={staticFile("icon.png")} style={{ width: 320, height: 320 }} />
      </Interactive.Div>

      <Interactive.Div
        name="App name"
        style={{
          position: "absolute",
          top: 780,
          fontFamily: display,
          fontWeight: 800,
          fontSize: 124,
          letterSpacing: "-0.03em",
          opacity: interpolate(frame, [12, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          translate: interpolate(frame, [12, 30], ["0px 40px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        Шагомер
      </Interactive.Div>

      <Interactive.Div
        name="Tagline"
        style={{
          position: "absolute",
          top: 960,
          fontSize: 60,
          fontWeight: 700,
          color: "#1f8a4c",
          opacity: interpolate(frame, [22, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        Ходите — и получайте деньги
      </Interactive.Div>

      <Interactive.Div
        name="Download button"
        style={{
          position: "absolute",
          top: 1180,
          paddingTop: 40,
          paddingBottom: 40,
          paddingLeft: 80,
          paddingRight: 80,
          borderRadius: 999,
          backgroundColor: "#1f8a4c",
          color: "white",
          fontFamily: display,
          fontWeight: 800,
          fontSize: 60,
          boxShadow: "0 24px 60px rgba(31,138,76,0.4)",
          scale: interpolate(frame, [36, 52, 96, 106, 116], [0, 1, 1, 1.06, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: [Easing.spring({ damping: 12 }), Easing.linear, Easing.inOut(Easing.sin), Easing.inOut(Easing.sin)],
            output: "perceptual-scale",
          }),
        }}
      >
        Скачать бесплатно
      </Interactive.Div>

      <Interactive.Div
        name="Link note"
        style={{
          position: "absolute",
          top: 1400,
          fontSize: 48,
          fontWeight: 600,
          color: "#5e6b63",
          opacity: interpolate(frame, [50, 62], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        Ссылка — под видео
      </Interactive.Div>

      <Audio name="Icon pop" src={staticFile("pop.wav")} from={4} volume={0.5} />
      <Audio name="Button ding" src={staticFile("ding.wav")} from={38} volume={0.35} />
    </AbsoluteFill>
  );
};
