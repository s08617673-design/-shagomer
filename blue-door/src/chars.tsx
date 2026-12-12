import React from "react";
import { blinkAmt, C } from "./util";

export type Mood = "neutral" | "happy" | "sad" | "shock" | "determined" | "grumpy" | "soft";

export type CharProps = {
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
  t: number;
  walk?: number;
  armF?: number; // front arm angle, 0 = down, 90 = straight forward, 180 = up
  armB?: number; // back arm angle
  look?: [number, number];
  mood?: Mood;
  talk?: number;
  tilt?: number;
  headTilt?: number;
  held?: React.ReactNode; // in front paw
  heldB?: React.ReactNode; // in back paw
  crouch?: number; // 0..1 lowers body (hides legs)
  shadow?: boolean;
  blink?: number; // override
  // character specific
  scarf?: number; // fox: 0..1 scarf visible
  wind?: number; // scarf direction/intensity (-1..1)
  apron?: boolean;
  wet?: number;
  glasses?: boolean;
  young?: boolean;
  cap?: boolean;
  tear?: number;
};

const Arm: React.FC<{
  sx: number;
  sy: number;
  a: number;
  len: number;
  w: number;
  color: string;
  paw: string;
  held?: React.ReactNode;
}> = ({ sx, sy, a, len, w, color, paw, held }) => (
  <g transform={`translate(${sx} ${sy}) rotate(${-a})`}>
    <line x1={0} y1={0} x2={0} y2={len} stroke={color} strokeWidth={w} strokeLinecap="round" />
    <circle cx={0} cy={len} r={w * 0.56} fill={paw} />
    {held ? <g transform={`translate(0 ${len + 4}) rotate(${a})`}>{held}</g> : null}
  </g>
);

const Eye: React.FC<{ x: number; y: number; bl: number; look: [number, number]; white?: boolean; r?: number; mood: Mood }> = ({
  x,
  y,
  bl,
  look,
  white,
  r = 8,
  mood,
}) => {
  const open = mood === "shock" ? 1.25 : mood === "sad" || mood === "soft" ? 0.85 : 1;
  const sy = Math.max(0.08, (1 - bl) * open);
  return (
    <g transform={`translate(${x} ${y})`}>
      {white ? <ellipse cx={0} cy={0} rx={r * 1.25} ry={r * 1.35 * sy} fill="#fff" /> : null}
      <ellipse cx={look[0] * 3} cy={look[1] * 3} rx={white ? r * 0.72 : r} ry={(white ? r * 0.8 : r * 1.25) * sy} fill="#24130a" />
      {sy > 0.5 ? <circle cx={look[0] * 3 - r * 0.3} cy={look[1] * 3 - r * 0.4} r={r * 0.3} fill="#fff" /> : null}
    </g>
  );
};

const Mouth: React.FC<{ x: number; y: number; mood: Mood; talk: number; w?: number; color?: string }> = ({
  x,
  y,
  mood,
  talk,
  w = 11,
  color = "#3a1d10",
}) => {
  if (talk > 0.05 || mood === "shock") {
    const o = mood === "shock" ? 0.8 : talk;
    return <ellipse cx={x} cy={y + 2} rx={w * 0.6} ry={2 + o * 8} fill="#5a1f1a" />;
  }
  const c = mood === "happy" ? 7 : mood === "soft" ? 4 : mood === "sad" || mood === "grumpy" ? -5 : mood === "determined" ? 0 : 3;
  return (
    <path
      d={`M ${x - w} ${y} Q ${x} ${y + c} ${x + w} ${y}`}
      stroke={color}
      strokeWidth={3.2}
      fill="none"
      strokeLinecap="round"
    />
  );
};

const base = (p: CharProps) => {
  const { t, walk = 0 } = p;
  const bob = Math.abs(Math.sin(t * 9)) * 7 * walk + Math.sin(t * 1.9) * 1.6;
  const leg = Math.sin(t * 9) * 30 * walk;
  const sc = p.s ?? 1;
  return { bob, leg, sc };
};

/* ------------------------------------------------------------------ FOX */
export const Fox: React.FC<CharProps> = (p) => {
  const { x, y, flip, t, mood = "neutral", talk = 0, look = [0, 0], tilt = 0, headTilt = 0, crouch = 0 } = p;
  const { bob, leg, sc } = base(p);
  const walk = p.walk ?? 0;
  const armF = p.armF ?? Math.sin(t * 9) * 26 * walk + 6;
  const armB = p.armB ?? -Math.sin(t * 9) * 26 * walk - 6;
  const bl = p.blink ?? blinkAmt(t, 1);
  const tail = Math.sin(t * 2.3) * 7 + Math.sin(t * 9) * 8 * walk;
  const fx = 7 + look[0] * 4;
  const wind = p.wind ?? -0.4;
  const scarf = p.scarf ?? 0;
  const wet = p.wet ?? 0;
  const earDroop = mood === "sad" ? 14 : wet * 10;
  const brow =
    mood === "determined" ? [8, -8] : mood === "sad" ? [-10, 10] : mood === "shock" ? [0, 0] : null;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -sc : sc} ${sc}) rotate(${tilt})`}>
      {p.shadow !== false ? <ellipse cx={0} cy={3} rx={64} ry={10} fill="#000" opacity={0.28} /> : null}
      <g transform={`translate(0 ${-bob + crouch * 46})`}>
        {/* tail */}
        <g transform={`translate(-30 -62) rotate(${tail})`}>
          <path d="M0 0 C-34 -6 -98 -26 -112 -88 C-120 -128 -98 -150 -82 -150 C-58 -150 -28 -92 4 -30Z" fill={C.fox} />
          <path d="M-112 -88 C-120 -128 -98 -150 -82 -150 C-70 -150 -60 -134 -52 -116 C-74 -122 -96 -110 -112 -88Z" fill={C.foxCream} />
        </g>
        {/* legs */}
        {crouch < 0.9 ? (
          <>
            <g transform={`translate(-16 -52) rotate(${leg})`}>
              <rect x={-10} y={0} width={20} height={50} rx={10} fill={C.foxDark} />
              <ellipse cx={5} cy={50} rx={16} ry={8} fill={C.foxDark} />
            </g>
            <g transform={`translate(16 -52) rotate(${-leg})`}>
              <rect x={-10} y={0} width={20} height={50} rx={10} fill={C.foxDark} />
              <ellipse cx={5} cy={50} rx={16} ry={8} fill={C.foxDark} />
            </g>
          </>
        ) : null}
        <Arm sx={-30} sy={-128} a={armB} len={56} w={19} color="#d86a22" paw={C.foxDark} held={p.heldB} />
        {/* body */}
        <path d="M-46 -60 C-58 -100 -44 -152 0 -154 C44 -152 58 -100 46 -60 C40 -40 -40 -40 -46 -60Z" fill={C.fox} />
        <ellipse cx={8} cy={-94} rx={27} ry={38} fill={C.foxCream} />
        {p.apron !== false ? (
          <g>
            <path d="M-36 -116 L40 -116 L46 -56 C24 -44 -22 -44 -44 -56Z" fill={C.teal} />
            <rect x={-8} y={-96} width={30} height={22} rx={5} fill="#17666b" />
            <path d="M-30 -116 L-18 -146 M34 -116 L22 -146" stroke={C.teal} strokeWidth={6} strokeLinecap="round" />
          </g>
        ) : null}
        {/* scarf */}
        {scarf > 0.02 ? (
          <g opacity={Math.min(1, scarf * 2)}>
            <path
              d={`M-30 -146 C${-60 + wind * 60} ${-150 - Math.sin(t * 5) * 8} ${-70 + wind * 110} ${-128 + Math.sin(t * 6) * 10} ${-58 + wind * 150} ${-112 + Math.sin(t * 4.4) * 12} L${-50 + wind * 150} ${-92 + Math.sin(t * 4.4) * 12} C${-50 + wind * 100} ${-108} ${-40 + wind * 50} ${-128} -28 -128Z`}
              fill="#b8372c"
            />
            <path d="M-42 -154 C-20 -140 22 -140 44 -154 L46 -134 C22 -120 -20 -120 -44 -134Z" fill={C.red} />
          </g>
        ) : null}
        {/* head */}
        <g transform={`translate(4 -196) rotate(${headTilt})`}>
          <g transform={`rotate(${-earDroop} -40 -40)`}>
            <path d="M-56 -26 L-64 -96 L-14 -52Z" fill={C.fox} />
            <path d="M-50 -40 L-56 -80 L-28 -52Z" fill={C.foxDark} />
          </g>
          <g transform={`rotate(${earDroop} 40 -40)`}>
            <path d="M56 -26 L64 -96 L14 -52Z" fill={C.fox} />
            <path d="M50 -40 L56 -80 L28 -52Z" fill={C.foxDark} />
          </g>
          <path d="M-70 0 L-90 16 L-66 22Z M70 0 L90 16 L66 22Z" fill={C.foxCream} />
          <path d="M-70 0 C-72 -46 -40 -64 0 -64 C40 -64 72 -46 70 0 C68 30 30 52 0 52 C-30 52 -68 30 -70 0Z" fill={C.fox} />
          <path
            d={`M-69 3 C-46 -6 ${-22 + fx} 0 ${fx} 16 C${22 + fx} 0 46 -6 69 3 C63 32 30 52 0 52 C-30 52 -63 32 -69 3Z`}
            fill={C.foxCream}
          />
          <Eye x={-27 + fx} y={-9} bl={bl} look={look} mood={mood} />
          <Eye x={27 + fx} y={-9} bl={bl} look={look} mood={mood} />
          {brow ? (
            <path
              d={`M${-40 + fx} ${-28 - brow[0] * 0.5} L${-16 + fx} ${-28 + brow[0] * 0.5} M${16 + fx} ${-28 - brow[1] * 0.5} L${40 + fx} ${-28 + brow[1] * 0.5}`}
              stroke={C.foxDark}
              strokeWidth={4.5}
              strokeLinecap="round"
            />
          ) : null}
          <ellipse cx={fx} cy={20} rx={9.5} ry={7} fill="#2a1408" />
          <Mouth x={fx} y={33} mood={mood} talk={talk} />
          {mood === "happy" || mood === "soft" ? (
            <>
              <ellipse cx={-42 + fx} cy={12} rx={9} ry={5} fill="#f4a08a" opacity={0.6} />
              <ellipse cx={42 + fx} cy={12} rx={9} ry={5} fill="#f4a08a" opacity={0.6} />
            </>
          ) : null}
          {wet > 0.1 ? (
            <g fill="#bfe3ff" opacity={wet}>
              <path d={`M-60 ${40 + ((t * 60) % 40)} q5 10 0 14 q-5 -4 0 -14Z`} />
              <path d={`M52 ${30 + ((t * 50 + 20) % 46)} q5 10 0 14 q-5 -4 0 -14Z`} />
            </g>
          ) : null}
        </g>
        <Arm sx={30} sy={-128} a={armF} len={56} w={19} color={C.fox} paw={C.foxDark} held={p.held} />
      </g>
    </g>
  );
};

/* -------------------------------------------------------------- RACCOON */
export const Raccoon: React.FC<CharProps> = (p) => {
  const { x, y, flip, t, mood = "grumpy", talk = 0, look = [0, 0], tilt = 0, headTilt = 0, crouch = 0, young } = p;
  const { bob, leg, sc } = base(p);
  const walk = p.walk ?? 0;
  const armF = p.armF ?? Math.sin(t * 9) * 20 * walk + 5;
  const armB = p.armB ?? -Math.sin(t * 9) * 20 * walk - 5;
  const bl = p.blink ?? blinkAmt(t, 2);
  const fx = 6 + look[0] * 4;
  const coat = young ? "#3f7d5a" : "#7c2f3c";
  const coatD = young ? "#2f6247" : "#5f2230";
  const fur = young ? "#a7acb8" : C.rac;
  const browC = young ? C.racDark : "#f4f2ec";
  const bA = mood === "sad" || mood === "soft" ? -9 : mood === "shock" ? 0 : 9;
  const glasses = p.glasses ?? !young;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -sc : sc} ${sc}) rotate(${tilt})`}>
      {p.shadow !== false ? <ellipse cx={0} cy={3} rx={72} ry={11} fill="#000" opacity={0.28} /> : null}
      <g transform={`translate(0 ${-bob + crouch * 50})`}>
        {/* striped tail */}
        <g transform={`translate(-40 -60) rotate(${Math.sin(t * 1.7) * 5})`}>
          <path d="M0 0 C-40 -4 -92 -30 -98 -96" stroke={fur} strokeWidth={44} strokeLinecap="round" fill="none" />
          <path d="M0 0 C-40 -4 -92 -30 -98 -96" stroke={C.racDark} strokeWidth={44} strokeDasharray="20 24" strokeDashoffset={-14} fill="none" />
          <circle cx={-98} cy={-98} r={22} fill={C.racDark} />
        </g>
        {crouch < 0.9 ? (
          <>
            <g transform={`translate(-20 -56) rotate(${leg})`}>
              <rect x={-12} y={0} width={24} height={54} rx={11} fill={C.racDark} />
              <ellipse cx={5} cy={54} rx={18} ry={9} fill={C.racDark} />
            </g>
            <g transform={`translate(20 -56) rotate(${-leg})`}>
              <rect x={-12} y={0} width={24} height={54} rx={11} fill={C.racDark} />
              <ellipse cx={5} cy={54} rx={18} ry={9} fill={C.racDark} />
            </g>
          </>
        ) : null}
        <Arm sx={-36} sy={-140} a={armB} len={60} w={22} color={coatD} paw={C.racDark} held={p.heldB} />
        {/* body */}
        <path d="M-56 -62 C-70 -108 -50 -168 0 -170 C50 -168 70 -108 56 -62 C48 -40 -48 -40 -56 -62Z" fill={coat} />
        <path d="M-16 -168 L8 -110 L30 -168Z" fill={C.cream} />
        <path d="M8 -110 L8 -50" stroke={coatD} strokeWidth={4} />
        <circle cx={16} cy={-96} r={4} fill={C.brass} />
        <circle cx={16} cy={-74} r={4} fill={C.brass} />
        {/* head */}
        <g transform={`translate(5 -214) rotate(${headTilt})`}>
          <circle cx={-52} cy={-46} r={20} fill={fur} />
          <circle cx={-52} cy={-46} r={11} fill={C.racDark} />
          <circle cx={52} cy={-46} r={20} fill={fur} />
          <circle cx={52} cy={-46} r={11} fill={C.racDark} />
          <path d="M-74 4 L-98 22 L-68 28Z M74 4 L98 22 L68 28Z" fill={C.racLight} />
          <path d="M-76 0 C-78 -48 -42 -64 0 -64 C42 -64 78 -48 76 0 C74 32 34 54 0 54 C-34 54 -74 32 -76 0Z" fill={fur} />
          <path d={`M${-70} -22 C-50 -44 ${-20 + fx} -40 ${fx} -26 C${20 + fx} -40 50 -44 70 -22 L68 -8 L-68 -8Z`} fill={C.racLight} />
          <ellipse cx={-31 + fx} cy={-5} rx={30} ry={18} fill={C.racDark} transform={`rotate(14 ${-31 + fx} -5)`} />
          <ellipse cx={31 + fx} cy={-5} rx={30} ry={18} fill={C.racDark} transform={`rotate(-14 ${31 + fx} -5)`} />
          <ellipse cx={fx} cy={24} rx={32} ry={24} fill={C.racLight} />
          <Eye x={-28 + fx} y={-6} bl={bl} look={look} white r={7} mood={mood} />
          <Eye x={28 + fx} y={-6} bl={bl} look={look} white r={7} mood={mood} />
          <path
            d={`M${-50 + fx} ${-30 - bA} L${-12 + fx} ${-30 + bA} M${12 + fx} ${-30 + bA} L${50 + fx} ${-30 - bA}`}
            stroke={browC}
            strokeWidth={young ? 5 : 9}
            strokeLinecap="round"
          />
          {glasses ? (
            <g stroke={C.brass} strokeWidth={3.5} fill="rgba(255,255,255,0.08)">
              <circle cx={-28 + fx} cy={-5} r={19} />
              <circle cx={28 + fx} cy={-5} r={19} />
              <path d={`M${-9 + fx} -5 L${9 + fx} -5`} />
            </g>
          ) : null}
          <ellipse cx={fx} cy={12} rx={10} ry={7.5} fill="#1c1c22" />
          <Mouth x={fx} y={30} mood={mood} talk={talk} w={12} color="#3a3338" />
          {!young ? (
            <path d={`M${-34 + fx} 22 l-26 -4 M${-34 + fx} 28 l-26 6 M${34 + fx} 22 l26 -4 M${34 + fx} 28 l26 6`} stroke="#fff" strokeWidth={1.6} opacity={0.7} />
          ) : null}
          {p.tear ? (
            <path d={`M${44 + fx} ${8 + p.tear * 26} q6 12 0 17 q-6 -5 0 -17Z`} fill="#bfe3ff" opacity={Math.min(1, p.tear * 3)} />
          ) : null}
        </g>
        <Arm sx={36} sy={-140} a={armF} len={60} w={22} color={coat} paw={C.racDark} held={p.held} />
      </g>
    </g>
  );
};

/* --------------------------------------------------------------- BADGER */
export const Badger: React.FC<CharProps> = (p) => {
  const { x, y, flip, t, mood = "neutral", talk = 0, look = [0, 0], tilt = 0, headTilt = 0, crouch = 0, young } = p;
  const { bob, leg, sc } = base(p);
  const walk = p.walk ?? 0;
  const armF = p.armF ?? Math.sin(t * 9) * 20 * walk + 5;
  const armB = p.armB ?? -Math.sin(t * 9) * 20 * walk - 5;
  const bl = p.blink ?? blinkAmt(t, 3);
  const fx = 6 + look[0] * 4;
  const sw = young ? "#c9973a" : "#2f4d74";
  const swD = young ? "#a87a28" : "#243c5c";
  const bA = mood === "sad" || mood === "soft" ? -8 : mood === "shock" ? 0 : 3;
  const cap = p.cap ?? !young;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -sc : sc} ${sc}) rotate(${tilt})`}>
      {p.shadow !== false ? <ellipse cx={0} cy={3} rx={76} ry={11} fill="#000" opacity={0.28} /> : null}
      <g transform={`translate(0 ${-bob + crouch * 50})`}>
        {crouch < 0.9 ? (
          <>
            <g transform={`translate(-22 -50) rotate(${leg})`}>
              <rect x={-13} y={0} width={26} height={48} rx={12} fill={C.badDark} />
              <ellipse cx={5} cy={48} rx={19} ry={9} fill={C.badDark} />
            </g>
            <g transform={`translate(22 -50) rotate(${-leg})`}>
              <rect x={-13} y={0} width={26} height={48} rx={12} fill={C.badDark} />
              <ellipse cx={5} cy={48} rx={19} ry={9} fill={C.badDark} />
            </g>
          </>
        ) : null}
        <Arm sx={-40} sy={-134} a={armB} len={58} w={24} color={swD} paw={C.badDark} held={p.heldB} />
        <path d="M-62 -58 C-78 -104 -56 -164 0 -166 C56 -164 78 -104 62 -58 C54 -36 -54 -36 -62 -58Z" fill={sw} />
        <path d="M-58 -78 C-30 -66 30 -66 58 -78 M-64 -102 C-30 -90 30 -90 64 -102 M-60 -128 C-30 -116 30 -116 60 -128" stroke={swD} strokeWidth={5} fill="none" opacity={0.8} />
        <path d="M-40 -160 C-20 -146 22 -146 42 -160 L42 -148 C22 -134 -20 -134 -40 -148Z" fill={swD} />
        {/* head */}
        <g transform={`translate(5 -206) rotate(${headTilt})`}>
          <circle cx={-56} cy={-40} r={17} fill={C.badDark} />
          <circle cx={-56} cy={-40} r={9} fill={C.badLight} />
          <circle cx={56} cy={-40} r={17} fill={C.badDark} />
          <circle cx={56} cy={-40} r={9} fill={C.badLight} />
          <path d="M-74 0 C-76 -46 -42 -62 0 -62 C42 -62 76 -46 74 0 C72 34 36 58 0 58 C-36 58 -72 34 -74 0Z" fill={C.badLight} />
          <path d={`M${-10 + fx} 26 C${-16 + fx} -6 -30 -38 -52 -56 L-72 -30 C-56 -16 ${-48 + fx} 6 ${-40 + fx} 30Z`} fill={C.badDark} />
          <path d={`M${10 + fx} 26 C${16 + fx} -6 30 -38 52 -56 L72 -30 C56 -16 ${48 + fx} 6 ${40 + fx} 30Z`} fill={C.badDark} />
          <Eye x={-33 + fx} y={-6} bl={bl} look={look} white r={6.5} mood={mood} />
          <Eye x={33 + fx} y={-6} bl={bl} look={look} white r={6.5} mood={mood} />
          <path
            d={`M${-50 + fx} ${-26 - bA} L${-20 + fx} ${-26 + bA} M${20 + fx} ${-26 + bA} L${50 + fx} ${-26 - bA}`}
            stroke={young ? C.badDark : "#cfd2d8"}
            strokeWidth={young ? 0 : 7}
            strokeLinecap="round"
          />
          <ellipse cx={fx} cy={24} rx={13} ry={9.5} fill="#17171c" />
          <Mouth x={fx} y={42} mood={mood} talk={talk} w={12} color="#3a3338" />
          {cap ? (
            <g>
              <path d="M-58 -44 C-56 -96 56 -96 58 -44Z" fill="#e2a93b" />
              <rect x={-62} y={-54} width={124} height={18} rx={9} fill="#c98f28" />
              <circle cx={0} cy={-90} r={10} fill="#c98f28" />
            </g>
          ) : null}
          {p.tear ? (
            <path d={`M${46 + fx} ${8 + p.tear * 28} q6 12 0 17 q-6 -5 0 -17Z`} fill="#bfe3ff" opacity={Math.min(1, p.tear * 3)} />
          ) : null}
        </g>
        <Arm sx={40} sy={-134} a={armF} len={58} w={24} color={sw} paw={C.badDark} held={p.held} />
      </g>
    </g>
  );
};
