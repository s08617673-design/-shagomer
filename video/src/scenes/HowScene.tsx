import React from "react";
import { AbsoluteFill, Easing, Interactive, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { body, display } from "../fonts";

const Step: React.FC<{ n: string; title: string; text: string }> = ({ n, title, text }) => (
  <>
    <div
      style={{
        flexShrink: 0,
        width: 128,
        height: 128,
        borderRadius: "50%",
        backgroundColor: "#1f8a4c",
        color: "white",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: display,
        fontWeight: 800,
        fontSize: 64,
      }}
    >
      {n}
    </div>
    <div>
      <div style={{ fontFamily: display, fontWeight: 700, fontSize: 50, lineHeight: 1.15, letterSpacing: "-0.01em" }}>{title}</div>
      <div style={{ fontSize: 44, fontWeight: 500, lineHeight: 1.25, color: "#5e6b63", marginTop: 10 }}>{text}</div>
    </div>
  </>
);

/** Сцена 4: три шага — установить, ходить, получать деньги. */
export const HowScene: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      name="How"
      style={{
        backgroundColor: "#f3f6f1",
        alignItems: "center",
        fontFamily: body,
        color: "#16211a",
      }}
    >
      <Interactive.Div
        name="Title"
        style={{
          position: "absolute",
          top: 200,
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
        Как это
        <br />
        работает
      </Interactive.Div>

      <Interactive.Div
        name="Step 1"
        style={{
          position: "absolute",
          top: 520,
          width: 920,
          minHeight: 300,
          borderRadius: 44,
          padding: 44,
          backgroundColor: "#ffffff",
          border: "2px solid #d7e0d9",
          display: "flex",
          alignItems: "center",
          gap: 40,
          opacity: interpolate(frame, [22, 34], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [22, 44], ["200px 0px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        <Step n="1" title="Установите «Шагомер»" text="Для Android и iPhone" />
      </Interactive.Div>

      <Interactive.Div
        name="Step 2"
        style={{
          position: "absolute",
          top: 880,
          width: 920,
          minHeight: 300,
          borderRadius: 44,
          padding: 44,
          backgroundColor: "#ffffff",
          border: "2px solid #d7e0d9",
          display: "flex",
          alignItems: "center",
          gap: 40,
          opacity: interpolate(frame, [62, 74], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [62, 84], ["200px 0px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        <Step n="2" title="Ходите как обычно" text="Телефон в кармане — шаги считаются сами" />
      </Interactive.Div>

      <Interactive.Div
        name="Step 3"
        style={{
          position: "absolute",
          top: 1240,
          width: 920,
          minHeight: 300,
          borderRadius: 44,
          padding: 44,
          backgroundColor: "#fbefd6",
          border: "2px solid #e9c77d",
          display: "flex",
          alignItems: "center",
          gap: 40,
          opacity: interpolate(frame, [102, 114], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [102, 124], ["200px 0px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        <Step n="3" title="Получайте деньги" text="Спонсор видит баллы в таблице и платит на карту" />
      </Interactive.Div>

      <Audio name="Pop 1" src={staticFile("pop.wav")} from={24} volume={0.4} />
      <Audio name="Pop 2" src={staticFile("pop.wav")} from={64} volume={0.4} />
      <Audio name="Ding 3" src={staticFile("ding.wav")} from={104} volume={0.35} />
    </AbsoluteFill>
  );
};
