import React from "react";
import { AbsoluteFill } from "remotion";
import { C, rnd, useFmt } from "./util";
import { HAND, TITLE_I } from "./fonts";

/* ---------------------------------------------------------------- Stage */
export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="gGlow">
      <stop offset="0" stopColor="#ffd58a" stopOpacity={0.95} />
      <stop offset="0.35" stopColor="#ffbe6a" stopOpacity={0.45} />
      <stop offset="1" stopColor="#ffb050" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="gWhite">
      <stop offset="0" stopColor="#ffffff" stopOpacity={1} />
      <stop offset="0.4" stopColor="#fff3cf" stopOpacity={0.6} />
      <stop offset="1" stopColor="#ffe9a8" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="gCold">
      <stop offset="0" stopColor="#e8f6ff" stopOpacity={0.95} />
      <stop offset="0.4" stopColor="#9fd2ff" stopOpacity={0.45} />
      <stop offset="1" stopColor="#7fbfff" stopOpacity={0} />
    </radialGradient>
    <radialGradient id="gMoon">
      <stop offset="0" stopColor="#dfe8ff" stopOpacity={0.6} />
      <stop offset="1" stopColor="#dfe8ff" stopOpacity={0} />
    </radialGradient>
    <linearGradient id="gWall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#263a66" />
      <stop offset="1" stopColor="#1a2849" />
    </linearGradient>
    <linearGradient id="gNight" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#080d24" />
      <stop offset="1" stopColor="#2a4480" />
    </linearGradient>
    <linearGradient id="gDawn" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#5a5fa8" />
      <stop offset="0.6" stopColor="#f29a86" />
      <stop offset="1" stopColor="#ffd9a0" />
    </linearGradient>
    <linearGradient id="gSpill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#ffe6a6" stopOpacity={0.75} />
      <stop offset="1" stopColor="#ffd070" stopOpacity={0} />
    </linearGradient>
    <linearGradient id="gColdSpill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#d6efff" stopOpacity={0.8} />
      <stop offset="1" stopColor="#9fd2ff" stopOpacity={0} />
    </linearGradient>
    <linearGradient id="gPortal" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fff9e3" />
      <stop offset="1" stopColor="#ffd98c" />
    </linearGradient>
    <linearGradient id="gBeam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#fff2b8" stopOpacity={0.9} />
      <stop offset="1" stopColor="#ffe08a" stopOpacity={0} />
    </linearGradient>
    <linearGradient id="gFog" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#cfd8f5" stopOpacity={0} />
      <stop offset="0.5" stopColor="#cfd8f5" stopOpacity={0.5} />
      <stop offset="1" stopColor="#cfd8f5" stopOpacity={0} />
    </linearGradient>
    <radialGradient id="gVig">
      <stop offset="0.55" stopColor="#000" stopOpacity={0} />
      <stop offset="1" stopColor="#000" stopOpacity={0.55} />
    </radialGradient>
  </defs>
);

export const Stage: React.FC<{
  cam: { cx: number; cy: number; z: number };
  bg?: string;
  children: React.ReactNode;
  overlay?: React.ReactNode; // screen space, origin at centre
  fade?: number; // 0..1 black
  white?: number; // 0..1 white
  vignette?: boolean;
}> = ({ cam, bg = "#0a0f22", children, overlay, fade = 0, white = 0, vignette = true }) => {
  const { vw, vh } = useFmt();
  return (
    <AbsoluteFill style={{ background: bg }}>
      <svg viewBox={`0 0 ${vw} ${vh}`} width="100%" height="100%" style={{ display: "block" }}>
        <Defs />
        <g transform={`translate(${vw / 2} ${vh / 2}) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>{children}</g>
        {vignette ? <rect x={-vw * 0.2} y={-vh * 0.2} width={vw * 1.4} height={vh * 1.4} fill="url(#gVig)" /> : null}
        <g transform={`translate(${vw / 2} ${vh / 2})`}>{overlay}</g>
        {white > 0.001 ? <rect x={0} y={0} width={vw} height={vh} fill="#fffbe9" opacity={white} /> : null}
        {fade > 0.001 ? <rect x={0} y={0} width={vw} height={vh} fill="#04060f" opacity={fade} /> : null}
      </svg>
    </AbsoluteFill>
  );
};

/* ----------------------------------------------------------------- Door */
export type DoorP = {
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  open?: number; // 0..1
  shake?: number; // px
  light?: number; // 0..1 light coming through
  under?: number; // glow under the door
  cold?: boolean;
  inside?: React.ReactNode;
  xray?: number; // show bricks through the door
};

export const DOOR = { x: 1440, y: 300, w: 260, h: 520 };

const Bricks: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => {
  const rows = Math.ceil(h / 36);
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = -1; c < w / 80 + 1; c++) {
      const bx = x + c * 80 + (r % 2) * 40;
      out.push(
        <rect key={`${r}-${c}`} x={bx + 3} y={y + r * 36 + 3} width={74} height={30} rx={3} fill={rnd(r * 13 + c) > 0.5 ? "#8c4a3a" : "#7a3f33"} />,
      );
    }
  }
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#3a211d" />
      {out}
    </g>
  );
};

export const Door: React.FC<DoorP & { frame?: string }> = (p) => {
  const { open = 0, shake = 0, cold, xray = 0, frame = "#cdbf9f" } = p;
  const X = p.x ?? DOOR.x;
  const Y = p.y ?? DOOR.y;
  const W = p.w ?? DOOR.w;
  const H = p.h ?? DOOR.h;
  // drawn in a 260x520 local space and scaled to the requested size
  const x = 0;
  const y = 0;
  const w = 260;
  const h = 520;
  const id = React.useId().replace(/:/g, "");
  const c = Math.cos(open * 1.3);
  return (
    <g transform={`translate(${X} ${Y}) scale(${W / w} ${H / h})`}>
      <rect x={x - 24} y={y - 24} width={w + 48} height={h + 24} rx={6} fill={frame} />
      <rect x={x - 34} y={y - 40} width={w + 68} height={22} rx={5} fill={frame} />
      <clipPath id={`dc${id}`}>
        <rect x={x} y={y} width={w} height={h} />
      </clipPath>
      <g clipPath={`url(#dc${id})`}>
        {p.inside ?? (open > 0.001 || xray > 0 ? (
          xray > 0 && open < 0.001 ? (
            <Bricks x={x} y={y} w={w} h={h} />
          ) : (
            <g>
              <rect x={x} y={y} width={w} height={h} fill={cold ? "#dff1ff" : "url(#gPortal)"} />
              <circle cx={x + w * 0.4} cy={y + h * 0.45} r={w} fill={cold ? "url(#gCold)" : "url(#gWhite)"} />
            </g>
          )
        ) : (
          <rect x={x} y={y} width={w} height={h} fill="#04060d" />
        ))}
      </g>
      <g transform={`translate(${x + w + shake} ${y}) scale(${c} 1) translate(${-w} 0) rotate(${shake * 0.05} ${w} ${h})`} opacity={1 - xray * 0.72}>
        <rect x={0} y={0} width={w} height={h} fill={C.door} />
        <rect x={0} y={0} width={w} height={h} fill="#000" opacity={open * 0.35} />
        {[0, 1].map((i) =>
          [0, 1].map((j) => (
            <g key={`${i}${j}`}>
              <rect x={26 + i * 112} y={30 + j * 250} width={96} height={j ? 210 : 196} rx={6} fill={C.doorDark} />
              <rect x={34 + i * 112} y={38 + j * 250} width={80} height={j ? 194 : 180} rx={4} fill={C.door} />
            </g>
          )),
        )}
        <rect x={0} y={0} width={10} height={h} fill={C.doorLight} opacity={0.5} />
        <circle cx={34} cy={h * 0.53} r={15} fill={C.brass} />
        <circle cx={31} cy={h * 0.53 - 4} r={5} fill="#fff3c4" opacity={0.8} />
        <path d={`M34 ${h * 0.53 + 30} m-4 0 a4 4 0 1 1 8 0 l2 14 h-12Z`} fill="#10203f" />
      </g>
    </g>
  );
};

/** Light effects of the door, drawn above the darkness overlay */
export const DoorLight: React.FC<DoorP & { floorY?: number }> = (p) => {
  const { x = DOOR.x, y = DOOR.y, w = DOOR.w, h = DOOR.h, open = 0, light = 0, under = 0, cold, floorY = 820 } = p;
  const c = Math.cos(open * 1.3);
  const gap = w * (1 - c);
  const col = cold ? "url(#gCold)" : "url(#gGlow)";
  return (
    <g>
      {under > 0.01 ? (
        <>
          <ellipse cx={x + w / 2} cy={floorY + 6} rx={w * 0.75} ry={46} fill={col} opacity={under} />
          <rect x={x + 6} y={y + h - 5} width={w - 12} height={6} fill={cold ? "#e8f6ff" : "#fff0bf"} opacity={Math.min(1, under * 1.4)} />
        </>
      ) : null}
      {light > 0.01 && gap > 1 ? (
        <>
          <path
            d={`M${x} ${floorY} L${x + gap} ${floorY} L${x + gap + 120} ${floorY + 300} L${x - 420 - gap} ${floorY + 300}Z`}
            fill={cold ? "url(#gColdSpill)" : "url(#gSpill)"}
            opacity={light * 0.8}
          />
          <ellipse cx={x + gap / 2} cy={y + h / 2} rx={260 + gap * 1.6} ry={h * 0.85} fill={col} opacity={light * 0.55} />
        </>
      ) : null}
    </g>
  );
};

/* ---------------------------------------------------------------- Clock */
export const Clock: React.FC<{ x: number; y: number; h: number; m: number; t: number; r?: number }> = ({ x, y, h, m, t, r = 62 }) => {
  const ma = (m / 60) * 360;
  const ha = ((h % 12) / 12) * 360 + (m / 60) * 30;
  const sa = Math.floor(t) * 6 + Math.min(1, (t % 1) * 8) * 6;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 12} fill="#5b3a2a" />
      <circle r={r} fill="#fbf1dc" />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={-2.5} y={-r + 6} width={5} height={i % 3 === 0 ? 14 : 8} fill="#4a3520" transform={`rotate(${i * 30})`} />
      ))}
      <rect x={-4} y={-r * 0.5} width={8} height={r * 0.5 + 6} rx={4} fill="#2b1d12" transform={`rotate(${ha})`} />
      <rect x={-3} y={-r * 0.8} width={6} height={r * 0.8 + 6} rx={3} fill="#2b1d12" transform={`rotate(${ma})`} />
      <rect x={-1.2} y={-r * 0.84} width={2.4} height={r * 0.84 + 12} fill={C.red} transform={`rotate(${sa})`} />
      <circle r={5} fill={C.red} />
    </g>
  );
};

/* ------------------------------------------------------------ Small props */
export const Mug: React.FC<{ x: number; y: number; s?: number; steam?: number; t?: number; color?: string }> = ({
  x,
  y,
  s = 1,
  steam = 0,
  t = 0,
  color = "#fbf6ea",
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M14 -26 C36 -28 36 -6 14 -8" stroke={color} strokeWidth={6} fill="none" />
    <path d="M-18 -34 L18 -34 L15 -4 C14 0 -14 0 -15 -4Z" fill={color} />
    <ellipse cx={0} cy={-34} rx={18} ry={4} fill="#6b3d22" />
    <rect x={-17} y={-22} width={33} height={5} fill={C.door} opacity={0.85} />
    {steam > 0
      ? [0, 1].map((i) => (
          <path
            key={i}
            d={`M${-6 + i * 12} -42 q${Math.sin(t * 2 + i) * 8} -14 0 -28 q${-Math.sin(t * 2 + i) * 8} -14 0 -26`}
            stroke="#fff"
            strokeWidth={3.5}
            strokeLinecap="round"
            fill="none"
            opacity={steam * (0.35 + 0.15 * Math.sin(t * 3 + i * 2))}
          />
        ))
      : null}
  </g>
);

export const Plane: React.FC<{ x: number; y: number; rot?: number; s?: number; flip?: boolean; glow?: number }> = ({
  x,
  y,
  rot = 0,
  s = 1,
  flip,
  glow = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
    {glow > 0 ? <circle r={90} fill="url(#gGlow)" opacity={glow} /> : null}
    <path d="M44 0 L-50 -26 L-30 0Z" fill="#f6e7b9" />
    <path d="M44 0 L-50 24 L-30 0Z" fill={C.paperDark} />
    <path d="M44 0 L-30 0 L-22 18Z" fill="#bfa560" />
  </g>
);

export const MiniLetter: React.FC<{ glow?: number; s?: number; rot?: number; envelope?: boolean }> = ({ glow = 0, s = 1, rot = -8, envelope }) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    {glow > 0 ? <circle r={80} fill="url(#gGlow)" opacity={glow} /> : null}
    <rect x={-24} y={-17} width={48} height={34} rx={3} fill={envelope ? "#f7f0df" : C.paper} stroke={C.paperDark} strokeWidth={2} />
    {envelope ? (
      <path d="M-24 -17 L0 4 L24 -17" stroke="#c9bfa5" strokeWidth={2} fill="none" />
    ) : (
      <path d="M-16 -7 h30 M-16 0 h26 M-16 7 h18" stroke={C.ink} strokeWidth={1.8} opacity={0.6} />
    )}
  </g>
);

/** Big letter close-up, origin at its centre. w=600 h=740 */
export const BigLetter: React.FC<{
  reveal: number; // 0..1 handwriting progress
  stamp?: number; // 0..1 the date pops
  to?: string;
  lines?: string[];
  year?: string;
  tint?: string;
  body?: string[];
}> = ({ reveal, stamp = 0, to = "To: Pebble", lines = ["The Lighthouse", "Edge of the Fog Sea"], year = "1974", tint = C.paper, body }) => {
  const id = React.useId().replace(/:/g, "");
  return (
    <g>
      <rect x={-296} y={-366} width={600} height={740} rx={10} fill="#000" opacity={0.3} />
      <rect x={-300} y={-370} width={600} height={740} rx={10} fill={tint} />
      <path d="M-300 -124 H300 M-300 124 H300 M0 -370 V370" stroke={C.paperDark} strokeWidth={3} opacity={0.5} />
      <path d="M-300 -370 L-70 -124 L-300 -124Z" fill="#000" opacity={0.04} />
      <circle cx={190} cy={250} r={64} fill="none" stroke="#b08a4a" strokeWidth={10} opacity={0.18} />
      <clipPath id={`lr${id}`}>
        <rect x={-300} y={-370} width={600 * reveal} height={740} />
      </clipPath>
      <g clipPath={`url(#lr${id})`} fontFamily={HAND} fill={C.ink}>
        <text x={-250} y={-250} fontSize={78} fontWeight={700}>{to}</text>
        {lines.map((l, i) => (
          <text key={i} x={-250} y={-160 + i * 76} fontSize={62}>{l}</text>
        ))}
        {(body ?? []).map((l, i) => (
          <text key={i} x={-250} y={40 + i * 62} fontSize={48} opacity={0.85}>{l}</text>
        ))}
        {!body ? (
          <path d="M-250 30 h380 M-250 80 h440 M-250 130 h300 M-250 180 h410 M-250 230 h220" stroke={C.ink} strokeWidth={5} strokeLinecap="round" opacity={0.28} />
        ) : null}
      </g>
      {stamp > 0 ? (
        <g transform={`translate(150 -250) rotate(-12) scale(${0.6 + 0.4 * Math.min(1, stamp) + (stamp < 1 ? (1 - stamp) * 0.8 : 0)})`} opacity={Math.min(1, stamp * 2)}>
          <circle r={86} fill="none" stroke="#a8392c" strokeWidth={7} />
          <circle r={70} fill="none" stroke="#a8392c" strokeWidth={2.5} />
          <text textAnchor="middle" y={20} fontFamily={HAND} fontWeight={700} fontSize={70} fill="#a8392c">{year}</text>
        </g>
      ) : null}
    </g>
  );
};

export const Bistro: React.FC<{ x: number; y?: number }> = ({ x, y = 820 }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={4} rx={130} ry={14} fill="#000" opacity={0.25} />
    <rect x={-8} y={-118} width={16} height={118} fill="#2a1c16" />
    <ellipse cx={0} cy={0} rx={48} ry={9} fill="#2a1c16" />
    <ellipse cx={0} cy={-120} rx={112} ry={16} fill="#8a5a3c" />
    <ellipse cx={0} cy={-124} rx={112} ry={16} fill="#a26c48" />
  </g>
);

export const Stool: React.FC<{ x: number; y?: number }> = ({ x, y = 820 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-26 -104 L-36 0 M26 -104 L36 0 M-32 -40 H32" stroke="#2a1c16" strokeWidth={8} strokeLinecap="round" />
    <ellipse cx={0} cy={-106} rx={44} ry={10} fill="#8f3b34" />
  </g>
);

/* ----------------------------------------------------------------- Cafe */
export const Cafe: React.FC<{
  t: number;
  lamps?: number; // 0..1
  door?: DoorP;
  behind?: React.ReactNode; // behind the counter
  children?: React.ReactNode; // in front
  clock?: [number, number];
  dawn?: number;
  fireflies?: boolean;
  noCounterItems?: boolean;
}> = ({ t, lamps = 1, door = {}, behind, children, clock = [3, 7], dawn = 0, fireflies, noCounterItems }) => {
  const dark = (1 - lamps) * 0.62;
  return (
    <g>
      <rect x={-900} y={-600} width={3800} height={1430} fill="url(#gWall)" />
      <rect x={-900} y={640} width={3800} height={190} fill="#172340" />
      <rect x={-900} y={634} width={3800} height={10} fill="#2c4170" />
      {Array.from({ length: 48 }).map((_, i) => (
        <rect key={i} x={-900 + i * 80} y={646} width={3} height={176} fill="#101a31" opacity={0.6} />
      ))}
      {/* floor */}
      <rect x={-900} y={820} width={3800} height={700} fill={C.floor} />
      {Array.from({ length: 7 }).map((_, i) => (
        <rect key={i} x={-900} y={820 + i * i * 9 + i * 20} width={3800} height={3} fill="#2a1d18" opacity={0.7} />
      ))}
      <rect x={-900} y={814} width={3800} height={10} fill="#101a31" />
      {/* sign */}
      <text x={870} y={150} textAnchor="middle" fontFamily={TITLE_I} fontStyle="italic" fontWeight={600} fontSize={50} fill={C.cream} opacity={0.85}>
        Blue Door Café
      </text>
      <path d="M700 172 H1040" stroke={C.cream} strokeWidth={3} opacity={0.4} />
      {/* window */}
      <g>
        <rect x={110} y={190} width={400} height={380} fill="url(#gNight)" />
        <rect x={110} y={190} width={400} height={380} fill="url(#gDawn)" opacity={dawn} />
        {Array.from({ length: 22 }).map((_, i) => (
          <circle key={i} cx={120 + rnd(i) * 380} cy={200 + rnd(i + 40) * 250} r={1.5 + rnd(i + 9) * 1.8} fill="#fff" opacity={(0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + i))) * (1 - dawn)} />
        ))}
        <circle cx={400} cy={290} r={90} fill="url(#gMoon)" opacity={1 - dawn} />
        <circle cx={400} cy={290} r={36} fill="#fdf5d6" opacity={1 - dawn * 0.8} />
        <path d="M110 500 C200 470 260 520 330 490 C400 462 460 500 510 480 V570 H110Z" fill="#0c1430" opacity={0.9} />
        {fireflies
          ? Array.from({ length: 9 }).map((_, i) => (
              <circle
                key={i}
                cx={140 + rnd(i + 70) * 340 + Math.sin(t * 0.7 + i) * 24}
                cy={400 + rnd(i + 80) * 130 + Math.cos(t * 0.9 + i * 2) * 16}
                r={4}
                fill="#e9ff8a"
                opacity={0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i * 1.3))}
              />
            ))
          : null}
        <path d="M110 190 H510 V570 H110Z M310 190 V570 M110 380 H510" stroke="#d8c9a6" strokeWidth={14} fill="none" />
        <rect x={90} y={566} width={440} height={18} rx={5} fill="#d8c9a6" />
        <path d="M96 176 C150 300 140 440 100 566 L70 566 L70 176Z" fill="#8f3b34" />
        <path d="M524 176 C470 300 480 440 520 566 L550 566 L550 176Z" fill="#8f3b34" />
        <rect x={60} y={166} width={500} height={14} rx={7} fill="#5b3a2a" />
      </g>
      {/* shelves */}
      <g>
        {[330, 460].map((sy, r) => (
          <g key={sy}>
            <rect x={620} y={sy} width={500} height={14} rx={4} fill={C.wood} />
            {Array.from({ length: 9 }).map((_, i) => {
              const kx = 646 + i * 54;
              const kind = (i + r * 2) % 4;
              const col = ["#fbf6ea", "#e9b872", "#7fb8a4", "#d9725e"][(i * 3 + r) % 4];
              return kind === 0 ? (
                <rect key={i} x={kx - 14} y={sy - 52} width={30} height={52} rx={7} fill={col} opacity={0.9} />
              ) : kind === 1 ? (
                <g key={i}>
                  <rect x={kx - 15} y={sy - 30} width={30} height={30} rx={5} fill={col} />
                  <path d={`M${kx + 15} ${sy - 24} q14 2 0 16`} stroke={col} strokeWidth={5} fill="none" />
                </g>
              ) : kind === 2 ? (
                <g key={i}>
                  <rect x={kx - 13} y={sy - 44} width={26} height={44} rx={6} fill="#6f8fb8" opacity={0.75} />
                  <rect x={kx - 9} y={sy - 52} width={18} height={10} rx={3} fill={C.woodLight} />
                </g>
              ) : (
                <g key={i}>
                  <rect x={kx - 12} y={sy - 20} width={24} height={20} rx={4} fill="#b0623f" />
                  <path d={`M${kx} ${sy - 20} q-16 -22 -4 -40 M${kx} ${sy - 20} q14 -18 8 -36 M${kx} ${sy - 20} q0 -20 2 -46`} stroke="#5fa06c" strokeWidth={5} strokeLinecap="round" fill="none" />
                </g>
              );
            })}
          </g>
        ))}
      </g>
      <Clock x={1290} y={250} h={clock[0]} m={clock[1]} t={t} />
      <Door {...door} />
      {behind}
      {/* counter */}
      <g>
        <rect x={560} y={612} width={620} height={212} fill={C.wood} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={580 + i * 150} y={640} width={130} height={160} rx={8} fill="#5a3826" />
        ))}
        <rect x={540} y={590} width={660} height={28} rx={8} fill={C.woodLight} />
        <rect x={540} y={610} width={660} height={8} fill="#4a2e20" opacity={0.5} />
        {/* espresso machine */}
        <rect x={592} y={500} width={120} height={92} rx={10} fill="#b9bfca" />
        <rect x={592} y={500} width={120} height={26} rx={10} fill="#8c93a1" />
        <rect x={614} y={552} width={30} height={22} fill="#3a3f4a" />
        <rect x={660} y={552} width={30} height={22} fill="#3a3f4a" />
        <circle cx={622} cy={538} r={6} fill={C.red} />
        <circle cx={646} cy={538} r={6} fill="#f2c14e" />
        {/* cake dome */}
        {noCounterItems ? null : (
          <g>
            <rect x={1056} y={580} width={100} height={10} rx={4} fill="#d8d2c4" />
            <path d="M1066 580 C1066 520 1146 520 1146 580Z" fill="#cfe6f5" opacity={0.35} />
            <path d="M1080 580 L1106 548 L1132 580Z" fill="#e9b872" />
            <circle cx={1106} cy={546} r={7} fill={C.red} />
          </g>
        )}
      </g>
      {/* lamps */}
      {[770, 1010].map((lx) => (
        <g key={lx}>
          <rect x={lx - 2} y={-600} width={4} height={790} fill="#0d1428" />
          <path d={`M${lx - 46} 236 L${lx + 46} 236 L${lx + 22} 186 L${lx - 22} 186Z`} fill={C.red} />
          <ellipse cx={lx} cy={238} rx={30} ry={8} fill={lamps > 0.3 ? "#fff0bf" : "#5a4a3a"} />
        </g>
      ))}
      {children}
      {/* lighting */}
      <rect x={-900} y={-600} width={3800} height={2200} fill="#040818" opacity={dark} />
      {[770, 1010].map((lx) => (
        <g key={lx} opacity={lamps}>
          <ellipse cx={lx} cy={250} rx={300} ry={260} fill="url(#gGlow)" opacity={0.42} />
          <path d={`M${lx - 30} 240 L${lx + 30} 240 L${lx + 240} 830 L${lx - 240} 830Z`} fill="#ffcf85" opacity={0.045} />
        </g>
      ))}
      <ellipse cx={310} cy={700} rx={420} ry={420} fill="url(#gMoon)" opacity={0.16 * (1 - dawn)} />
      <ellipse cx={310} cy={560} rx={620} ry={520} fill="url(#gGlow)" opacity={0.3 * dawn} />
      <DoorLight {...door} />
    </g>
  );
};
