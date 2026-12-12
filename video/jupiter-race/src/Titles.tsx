import React from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { CUTS } from "./shots";

// Fonts are bundled locally (Michroma + Montserrat, both SIL OFL) so rendering needs no network
const titleFont = "Michroma";
const subFont = "Montserrat";
if (typeof document !== "undefined") {
  const handle = delayRender("Loading fonts");
  Promise.all([
    new FontFace(titleFont, `url(${staticFile("michroma.woff2")}) format("woff2")`, { weight: "400" }).load(),
    new FontFace(subFont, `url(${staticFile("montserrat.woff2")}) format("woff2")`, { weight: "100 900" }).load(),
  ])
    .then((faces) => {
      faces.forEach((f) => document.fonts.add(f));
      continueRender(handle);
    })
    .catch((e) => cancelRender(e));
}

const SHADOW = "0 4px 28px rgba(0,0,0,0.75), 0 0 6px rgba(0,0,0,0.6)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Letters: React.FC<{ text: string; start: number; frame: number; step?: number }> = ({ text, start, frame, step = 1.6 }) => (
  <>
    {text.split("").map((ch, i) => {
      const p = interpolate(frame, [start + i * step, start + i * step + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
      return (
        <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: p, transform: `translateY(${(1 - p) * 36}px)`, filter: `blur(${(1 - p) * 10}px)` }}>
          {ch}
        </span>
      );
    })}
  </>
);

const CarTitle: React.FC<{ from: number; to: number; title: string; sub: string; align: "left" | "right"; top: number }> = ({ from, to, title, sub, align, top }) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  const inAt = from + 14;
  const out = interpolate(frame, [to - 16, to - 6], [1, 0], clamp);
  const line = interpolate(frame, [inAt + 8, inAt + 30], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const subP = interpolate(frame, [inAt + 16, inAt + 34], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: 88, right: 88, top, textAlign: align, opacity: out, color: "#f6f1e8", textShadow: SHADOW }}>
      <div style={{ fontFamily: titleFont, fontSize: 104, letterSpacing: 10, lineHeight: 1.1, whiteSpace: "nowrap", WebkitTextStroke: "2.5px #f6f1e8" }}>
        <Letters text={title} start={inAt} frame={frame} />
      </div>
      <div style={{ height: 3, width: 300 * line, background: "#f6f1e8", margin: align === "left" ? "30px 0 30px 0" : "30px 0 30px auto", boxShadow: "0 2px 12px rgba(0,0,0,0.7)" }} />
      <div style={{ fontFamily: subFont, fontWeight: 500, fontSize: 42, letterSpacing: 9, opacity: subP, transform: `translateY(${(1 - subP) * 16}px)`, whiteSpace: "nowrap" }}>{sub}</div>
    </div>
  );
};

const Legend: React.FC = () => {
  const frame = useCurrentFrame();
  const from = CUTS[2];
  if (frame < from) return null;
  const rows = [
    { text: "LEGEND", at: from + 38, size: 112 },
    { text: "VS", at: from + 54, size: 84 },
    { text: "LEGEND", at: from + 66, size: 112 },
  ];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 500, textAlign: "center", fontFamily: titleFont, color: "#fbf7ef" }}>
      {rows.map((r, i) => (
        <div
          key={i}
          style={{
            fontSize: r.size,
            letterSpacing: 16,
            paddingLeft: 16,
            lineHeight: 1,
            marginBottom: 54,
            whiteSpace: "nowrap",
            WebkitTextStroke: "3px #fbf7ef",
            textShadow: "0 6px 34px rgba(0,0,0,0.85), 0 0 8px rgba(0,0,0,0.7)",
          }}
        >
          <Letters text={r.text} start={r.at} frame={frame} step={2.2} />
        </div>
      ))}
    </div>
  );
};

export const Titles: React.FC = () => {
  const frame = useCurrentFrame();
  // soft darkening behind the text areas so titles stay readable over the planet
  const b = frame >= CUTS[0] && frame < CUTS[1];
  const c = frame >= CUTS[1] && frame < CUTS[2];
  const d = frame >= CUTS[2];
  const dP = interpolate(frame, [CUTS[2] + 30, CUTS[2] + 60], [0, 1], clamp);
  return (
    <AbsoluteFill>
      {b ? <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.45) 22%, rgba(0,0,0,0) 46%)" }} /> : null}
      {c ? <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.4) 20%, rgba(0,0,0,0) 40%)" }} /> : null}
      {d ? <AbsoluteFill style={{ opacity: dP, background: "radial-gradient(ellipse 80% 30% at 50% 39%, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 100%)" }} /> : null}
      <CarTitle from={CUTS[0]} to={CUTS[1]} title="BMW M4" sub="COMPETITION · 510 PS" align="left" top={1380} />
      <CarTitle from={CUTS[1]} to={CUTS[2]} title="AMG SL 63" sub="MERCEDES-AMG · 585 PS" align="right" top={190} />
      <Legend />
    </AbsoluteFill>
  );
};
