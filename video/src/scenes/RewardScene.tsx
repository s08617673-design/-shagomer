import React from "react";
import { AbsoluteFill, Easing, Interactive, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { body, display } from "../fonts";

/** Сцена 2: 10 000 шагов = 1 балл, баллы = деньги на карту. */
export const RewardScene: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      name="Reward"
      style={{
        backgroundColor: "#f3f6f1",
        alignItems: "center",
        fontFamily: body,
        color: "#16211a",
      }}
    >
      <Interactive.Div
        name="Steps title"
        style={{
          position: "absolute",
          top: 250,
          fontFamily: display,
          fontWeight: 800,
          fontSize: 96,
          letterSpacing: "-0.03em",
          opacity: interpolate(frame, [4, 16], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [4, 22], ["0px 50px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        10&nbsp;000 шагов
      </Interactive.Div>

      <Interactive.Div
        name="Equals"
        style={{
          position: "absolute",
          top: 380,
          fontFamily: display,
          fontWeight: 800,
          fontSize: 120,
          color: "#1f8a4c",
          opacity: interpolate(frame, [14, 24], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        =
      </Interactive.Div>

      <Interactive.Div
        name="Coin"
        style={{
          position: "absolute",
          top: 560,
          width: 420,
          height: 420,
          borderRadius: "50%",
          background: "radial-gradient(circle at 35% 30%, #ffe7ad 0%, #ffd27a 40%, #c98a1b 100%)",
          boxShadow: "0 30px 70px rgba(201,138,27,0.45), inset 0 -14px 0 rgba(122,78,5,0.25)",
          border: "14px solid #e9b04a",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "#3a2605",
          scale: interpolate(frame, [20, 40], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 11 }),
            output: "perceptual-scale",
          }),
          rotate: interpolate(frame, [20, 44, 120], ["-25deg", "0deg", "6deg"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: [Easing.bezier(0.16, 1, 0.3, 1), Easing.inOut(Easing.sin)],
          }),
        }}
      >
        <div style={{ fontFamily: display, fontWeight: 900, fontSize: 190, lineHeight: 1 }}>1</div>
        <div style={{ fontFamily: display, fontWeight: 700, fontSize: 60, marginTop: 6 }}>балл</div>
      </Interactive.Div>

      <Interactive.Div
        name="Sponsor card"
        style={{
          position: "absolute",
          top: 1110,
          width: 920,
          paddingTop: 44,
          paddingBottom: 44,
          paddingLeft: 48,
          paddingRight: 48,
          borderRadius: 44,
          backgroundColor: "#ffffff",
          border: "2px solid #d7e0d9",
          boxShadow: "0 20px 50px rgba(15,90,58,0.12)",
          display: "flex",
          alignItems: "center",
          gap: 40,
          opacity: interpolate(frame, [48, 60], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [48, 68], ["0px 80px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        <div
          style={{
            flexShrink: 0,
            width: 190,
            height: 128,
            borderRadius: 20,
            background: "linear-gradient(135deg, #1f8a4c, #0f5a3a)",
            position: "relative",
            rotate: "-8deg",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 24,
              top: 30,
              width: 44,
              height: 34,
              borderRadius: 8,
              backgroundColor: "#ffd27a",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 24,
              bottom: 24,
              width: 120,
              height: 10,
              borderRadius: 5,
              backgroundColor: "rgba(255,255,255,0.55)",
            }}
          />
        </div>
        <div style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.22 }}>
          Спонсор переводит деньги за&nbsp;баллы на&nbsp;вашу карту
        </div>
      </Interactive.Div>

      <Interactive.Div
        name="Limit note"
        style={{
          position: "absolute",
          top: 1500,
          fontSize: 46,
          fontWeight: 600,
          color: "#5e6b63",
          opacity: interpolate(frame, [66, 80], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        Максимум 1 балл в день
      </Interactive.Div>

      <Audio name="Coin pop" src={staticFile("pop.wav")} from={22} volume={0.6} />
      <Audio name="Card pop" src={staticFile("pop.wav")} from={50} volume={0.35} />
    </AbsoluteFill>
  );
};
