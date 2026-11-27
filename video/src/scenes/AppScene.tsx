import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Interactive,
  interpolate,
  interpolateColors,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio } from "@remotion/media";
import { Ring } from "../components/Ring";
import { body, display, fmt } from "../fonts";

// Кадр, на котором сегодняшние шаги доходят до 10 000
const HIT = 100;

/** Экран приложения в базовых единицах 360 px — масштабируется под размер телефона. */
const AppScreen: React.FC<{ frame: number }> = ({ frame }) => {
  const steps = interpolate(frame, [18, HIT, 150], [7400, 10000, 10260], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.3, 0, 0.6, 1),
  });
  const hit = frame >= HIT;
  const ringColor = interpolateColors(frame, [HIT - 2, HIT + 6], ["#ffffff", "#ffd27a"]);
  const days: { d: string; s: number }[] = [
    { d: "27.11", s: steps },
    { d: "26.11", s: 12480 },
    { d: "25.11", s: 10905 },
    { d: "24.11", s: 8120 },
    { d: "23.11", s: 11302 },
    { d: "22.11", s: 6410 },
  ];

  return (
    <div style={{ width: 360, height: 762, backgroundColor: "#f3f6f1", color: "#16211a", fontFamily: body }}>
      <div
        style={{
          height: 36,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingLeft: 26,
          paddingRight: 24,
          fontSize: 14,
          fontWeight: 700,
        }}
      >
        <span>9:41</span>
        <span style={{ display: "flex", gap: 5, alignItems: "center" }}>
          <span style={{ width: 16, height: 9, borderRadius: 2, backgroundColor: "#16211a", opacity: 0.8 }} />
          <span style={{ width: 22, height: 11, borderRadius: 3, border: "1.5px solid #16211a", padding: 1.5 }}>
            <span style={{ display: "block", width: "75%", height: "100%", borderRadius: 1, backgroundColor: "#16211a" }} />
          </span>
        </span>
      </div>

      <div style={{ paddingLeft: 14, paddingRight: 14 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 6 }}>
          <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.02em" }}>Шагомер</div>
          <div style={{ display: "flex", border: "1px solid #d7e0d9", borderRadius: 9, overflow: "hidden", fontSize: 11, fontWeight: 700 }}>
            <span style={{ padding: "5px 10px", backgroundColor: "#1f8a4c", color: "white" }}>RU</span>
            <span style={{ padding: "5px 10px", color: "#5e6b63" }}>UZ</span>
          </div>
        </div>

        <div
          style={{
            marginTop: 12,
            borderRadius: 20,
            padding: 16,
            background: "linear-gradient(135deg, #1f8a4c, #0f5a3a)",
            color: "white",
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <Ring size={124} stroke={12} progress={steps / 10000} color={ringColor} track="rgba(255,255,255,0.2)">
            <div style={{ fontSize: 21, fontWeight: 800, fontVariantNumeric: "tabular-nums", color: ringColor }}>{fmt(steps)}</div>
            <div style={{ fontSize: 10, opacity: 0.8 }}>сегодня</div>
          </Ring>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 9.5, textTransform: "uppercase", letterSpacing: "0.06em", opacity: 0.8 }}>
              Ожидает выплаты, баллов
            </div>
            <div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.02em" }}>{hit ? 4 : 3}</div>
            <div style={{ fontSize: 17, fontWeight: 800, color: "#ffd27a" }}>{hit ? "20 000 сум" : "15 000 сум"}</div>
            <div style={{ fontSize: 10.5, opacity: 0.85, marginTop: 6 }}>
              {hit ? "Сегодняшний балл получен ★" : `До следующего балла: ${fmt(10000 - steps)} шагов`}
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 7, marginTop: 10 }}>
          {[
            { v: fmt(41052 + steps), l: "шагов всего", gold: false },
            { v: hit ? "6" : "5", l: "баллов получено", gold: false },
            { v: "10 000", l: "сум получено", gold: true },
          ].map((s) => (
            <div key={s.l} style={{ backgroundColor: "white", border: "1px solid #d7e0d9", borderRadius: 14, padding: "9px 11px" }}>
              <div style={{ fontSize: 15.5, fontWeight: 800, fontVariantNumeric: "tabular-nums", color: s.gold ? "#c98a1b" : "#16211a" }}>
                {s.v}
              </div>
              <div style={{ fontSize: 10, color: "#5e6b63" }}>{s.l}</div>
            </div>
          ))}
        </div>

        <div style={{ fontSize: 15, fontWeight: 800, marginTop: 16, marginBottom: 8 }}>Последние дни</div>
        <div style={{ backgroundColor: "white", border: "1px solid #d7e0d9", borderRadius: 14, paddingLeft: 14, paddingRight: 14 }}>
          {days.map((day, i) => {
            const dayHit = day.s >= 10000;
            return (
              <div
                key={day.d}
                style={{
                  display: "grid",
                  gridTemplateColumns: "40px 1fr 56px 28px",
                  gap: 8,
                  alignItems: "center",
                  paddingTop: 9,
                  paddingBottom: 9,
                  borderBottom: i < days.length - 1 ? "1px solid #d7e0d9" : "none",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                <span style={{ fontSize: 12, color: "#5e6b63" }}>{day.d}</span>
                <span style={{ height: 7, borderRadius: 4, backgroundColor: "#d7e0d9", overflow: "hidden" }}>
                  <span
                    style={{
                      display: "block",
                      height: "100%",
                      width: `${Math.min(100, (day.s / 10000) * 100)}%`,
                      backgroundColor: dayHit ? "#c98a1b" : "#1f8a4c",
                    }}
                  />
                </span>
                <span style={{ fontSize: 13, fontWeight: 800, textAlign: "right" }}>{fmt(day.s)}</span>
                <span
                  style={{
                    visibility: dayHit ? "visible" : "hidden",
                    backgroundColor: "#c98a1b",
                    color: "#1a1205",
                    borderRadius: 7,
                    fontSize: 10,
                    fontWeight: 800,
                    textAlign: "center",
                    paddingTop: 2,
                    paddingBottom: 2,
                  }}
                >
                  +1
                </span>
              </div>
            );
          })}
        </div>

        <div style={{ fontSize: 15, fontWeight: 800, marginTop: 16, marginBottom: 8 }}>Участник</div>
        <div style={{ backgroundColor: "white", border: "1px solid #d7e0d9", borderRadius: 14, padding: "10px 14px" }}>
          <div style={{ fontSize: 10, color: "#5e6b63" }}>Ваше имя (как вас знает спонсор)</div>
          <div style={{ fontSize: 14, fontWeight: 700, marginTop: 2 }}>Бабушка</div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8, fontSize: 10.5, color: "#5e6b63" }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: "#1f8a4c" }} />
            Отправлено: 27.11, 09:41
          </div>
        </div>
      </div>
    </div>
  );
};

/** Сцена 3: телефон с приложением, шаги доходят до 10 000, приходит уведомление «+1 балл». */
export const AppScene: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      name="App"
      style={{
        background: "linear-gradient(170deg, #1f8a4c 0%, #0f5a3a 60%, #0b3a25 100%)",
        alignItems: "center",
        fontFamily: body,
      }}
    >
      <Interactive.Div
        name="Caption"
        style={{
          position: "absolute",
          top: 120,
          width: 920,
          textAlign: "center",
          color: "white",
          fontFamily: display,
          fontWeight: 800,
          fontSize: 84,
          lineHeight: 1.12,
          letterSpacing: "-0.02em",
          opacity: interpolate(frame, [0, 14, 96, 102, 182, 192], [0, 1, 1, 0, 0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        Всё видно
        <br />
        в приложении
      </Interactive.Div>

      <Interactive.Div
        name="Phone"
        style={{
          position: "absolute",
          top: 400,
          width: 660,
          height: 1360,
          borderRadius: 96,
          backgroundColor: "#0b120e",
          padding: 16,
          boxShadow: "0 50px 120px rgba(0,0,0,0.45), inset 0 0 0 3px #2a3a2e",
          translate: interpolate(frame, [0, 28], ["0px 1100px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 200 }),
          }),
          scale: interpolate(frame, [28, 210], [1, 1.035], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            output: "perceptual-scale",
          }),
        }}
      >
        <div style={{ width: 628, height: 1328, borderRadius: 80, overflow: "hidden", position: "relative" }}>
          <div style={{ scale: "1.7444", transformOrigin: "top left" }}>
            <AppScreen frame={frame} />
          </div>
          <div
            style={{
              position: "absolute",
              top: 18,
              left: 244,
              width: 140,
              height: 38,
              borderRadius: 19,
              backgroundColor: "#0b120e",
            }}
          />
        </div>
      </Interactive.Div>

      <Interactive.Div
        name="Notification"
        style={{
          position: "absolute",
          top: 120,
          width: 940,
          borderRadius: 44,
          paddingTop: 30,
          paddingBottom: 30,
          paddingLeft: 32,
          paddingRight: 36,
          backgroundColor: "rgba(255,255,255,0.97)",
          boxShadow: "0 30px 80px rgba(0,0,0,0.35)",
          display: "flex",
          alignItems: "center",
          gap: 30,
          opacity: interpolate(frame, [100, 108, 174, 182], [0, 1, 1, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [100, 116, 174, 182], ["0px -200px", "0px 0px", "0px 0px", "0px -120px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: [Easing.spring({ damping: 14 }), Easing.linear, Easing.in(Easing.cubic)],
          }),
        }}
      >
        <Img src={staticFile("icon.png")} style={{ width: 120, height: 120, borderRadius: 30, flexShrink: 0 }} />
        <div style={{ color: "#16211a" }}>
          <div style={{ fontSize: 30, fontWeight: 700, color: "#5e6b63", letterSpacing: "0.04em" }}>ШАГОМЕР · сейчас</div>
          <div style={{ fontFamily: display, fontWeight: 800, fontSize: 56, marginTop: 4, color: "#c98a1b" }}>+1 балл!</div>
          <div style={{ fontSize: 40, fontWeight: 600, marginTop: 2 }}>Спонсор увидит его в таблице</div>
        </div>
      </Interactive.Div>

      <Audio name="Notification sound" src={staticFile("notify.wav")} from={100} volume={0.6} />
    </AbsoluteFill>
  );
};
