import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import timing from "./timing.json";
import cues from "./cues.json";

export const FPS = 30;

/** clamped interpolate over seconds */
export const k = (
  t: number,
  i: number[],
  o: number[],
  e?: (n: number) => number,
) =>
  interpolate(t, i, o, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: e,
  });

export const io = Easing.inOut(Easing.cubic);
export const eout = Easing.out(Easing.cubic);
export const ein = Easing.in(Easing.cubic);
export const back = Easing.out(Easing.back(1.6));

/** scene-local time in seconds */
export const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps;
};

type Line = { scene: string; start: number; dur: number; text: string; who: string };
export const LINES = timing.lines as Record<string, Line>;
export const SCENES = timing.scenes as Record<string, { start: number; dur: number }>;
/** start time (scene-local seconds) of a voiceover line */
export const L = (id: string) => LINES[id].start;
/** end time of a voiceover line */
export const E = (id: string) => LINES[id].start + LINES[id].dur;

/** deterministic pseudo random */
export const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** 0..1 eyelid closed amount, blinking every few seconds */
export const blinkAmt = (t: number, seed = 0) => {
  const period = 3.4 + rnd(seed) * 1.5;
  const ph = (t + seed * 1.7) % period;
  return ph < 0.16 ? Math.sin((ph / 0.16) * Math.PI) : 0;
};

/** mouth-open amount while talking between a and b */
export const talkAmt = (t: number, a: number, b: number) =>
  t > a && t < b ? 0.35 + 0.65 * Math.abs(Math.sin(t * 13) * Math.sin(t * 5.3 + 1)) : 0;

/** camera keyframes: [time, cx, cy, zoom] */
export type CamKey = [number, number, number, number];
export const camAt = (t: number, keys: CamKey[]) => {
  const ts = keys.map((q) => q[0]);
  if (keys.length === 1) return { cx: keys[0][1], cy: keys[0][2], z: keys[0][3] };
  return {
    cx: k(t, ts, keys.map((q) => q[1]), io),
    cy: k(t, ts, keys.map((q) => q[2]), io),
    z: k(t, ts, keys.map((q) => q[3]), io),
  };
};

/** Output format: horizontal 1920x1080 world window, or a narrower vertical one */
export const FmtCtx = React.createContext({ vw: 1920, vh: 1080, vertical: false });
export const useFmt = () => React.useContext(FmtCtx);

export const C = {
  night: "#0d1530",
  wall: "#1d2c4d",
  wallDark: "#152039",
  floor: "#3b2a24",
  wood: "#6a432f",
  woodLight: "#8a5a3c",
  door: "#2f6fe0",
  doorDark: "#1f4fb0",
  doorLight: "#5b93f5",
  brass: "#e0b04a",
  lamp: "#ffc46b",
  cream: "#fff1dc",
  paper: "#f1dfae",
  paperDark: "#d9c07f",
  ink: "#4a3520",
  fox: "#ea7a2e",
  foxDark: "#4e2814",
  foxCream: "#fff0dc",
  rac: "#9a9fab",
  racDark: "#32343d",
  racLight: "#eceae4",
  bad: "#50535e",
  badDark: "#22232a",
  badLight: "#f3f0ea",
  red: "#d9483b",
  teal: "#1f7a80",
};


type Cue = { scene: string; ref: string | null; anchor?: string; off: number; sfx: string | null };
/** scene-local time of a named cue (shared with the sound-effects generator) */
export const Q = (name: keyof typeof cues) => {
  const c = cues[name] as Cue;
  const b = c.ref ? (c.anchor === "end" ? E(c.ref) : L(c.ref)) : 0;
  return b + c.off;
};
/** decaying shake after an impact at t0 */
export const shakeAt = (t: number, t0: number, amp = 6, dur = 0.3) => {
  const d = t - t0;
  return d >= 0 && d < dur ? Math.sin(d * 75) * amp * (1 - d / dur) : 0;
};
