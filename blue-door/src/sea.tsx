import React from "react";
import { C, rnd } from "./util";
import { Door } from "./sets";

/* ---------------------------------------------------------------- waves */
const BASE = [600, 660, 730, 815, 910];
const COL = ["#5a6fb0", "#465a9c", "#344785", "#25356b", "#182550"];
const COL_DAWN = ["#b98fb8", "#9a78b0", "#74609f", "#514a88", "#35356c"];

export const waveY = (layer: number, x: number, t: number, storm: number) => {
  const A = (5 + layer * 3) * (1 + storm * 5.5);
  const f = 0.0062 - layer * 0.0007;
  const sp = (0.9 + layer * 0.25) * (1 + storm * 1.2);
  return A * Math.sin(x * f + t * sp + layer * 1.7) + A * 0.42 * Math.sin(x * f * 2.3 - t * sp * 1.4 + layer * 0.6);
};
export const waveSlope = (layer: number, x: number, t: number, storm: number) =>
  (Math.atan2(waveY(layer, x + 30, t, storm) - waveY(layer, x - 30, t, storm), 60) * 180) / Math.PI;
export const boatY = (x: number, t: number, storm: number) => BASE[2] + waveY(2, x, t, storm);

const WaveLayer: React.FC<{ layer: number; t: number; storm: number; x0: number; x1: number; fill: string; opacity?: number }> = ({
  layer,
  t,
  storm,
  x0,
  x1,
  fill,
  opacity = 1,
}) => {
  let d = `M${x0} ${BASE[layer] + waveY(layer, x0, t, storm)}`;
  for (let x = x0 + 40; x <= x1; x += 40) d += ` L${x} ${(BASE[layer] + waveY(layer, x, t, storm)).toFixed(1)}`;
  d += ` L${x1} 1700 L${x0} 1700Z`;
  return <path d={d} fill={fill} opacity={opacity} />;
};

export const Whale: React.FC<{ x: number; y: number; s?: number; t: number; flip?: boolean }> = ({ x, y, s = 1, t, flip }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 0.6 + x) * 12}) scale(${flip ? -s : s} ${s})`} fill="#e6ecff" opacity={0.2}>
    <ellipse cx={0} cy={0} rx={170} ry={62} />
    <circle cx={-90} cy={-34} r={46} />
    <circle cx={-20} cy={-50} r={52} />
    <circle cx={60} cy={-36} r={46} />
    <circle cx={120} cy={-6} r={40} />
    <path d={`M150 0 C200 -10 230 -40 ${270} ${-70 + Math.sin(t * 1.5) * 10} C262 -30 262 -10 ${280} ${20 + Math.sin(t * 1.5) * 10} C240 14 200 20 150 26Z`} />
    <circle cx={-110} cy={0} r={6} fill="#182550" opacity={0.9} />
    <path d="M-60 -96 q-10 -30 -30 -34 M-60 -96 q10 -30 30 -34" stroke="#e6ecff" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.5 + 0.5 * Math.sin(t)} />
  </g>
);

export const Lantern: React.FC<{ x: number; y: number; t: number; lit?: number; s?: number }> = ({ x, y, t, lit = 1, s = 1 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 0.8 + x * 0.01) * 14}) scale(${s})`}>
    <circle r={70} fill="url(#gGlow)" opacity={0.7 * lit} />
    <rect x={-13} y={-18} width={26} height={36} rx={8} fill={lit > 0.4 ? "#ffcf7a" : "#6a5a50"} />
    <rect x={-9} y={-23} width={18} height={6} rx={2} fill="#7a4a2a" />
    <rect x={-9} y={17} width={18} height={5} rx={2} fill="#7a4a2a" />
  </g>
);

export type SeaP = {
  t: number;
  storm?: number; // 0..1
  dawn?: number; // 0..1
  x0?: number;
  x1?: number;
  flashes?: number[]; // lightning times
  rain?: number;
  fog?: number;
  mid?: React.ReactNode; // between wave layers (boats etc.)
  back?: React.ReactNode; // behind the waves (islands, lighthouse)
  sky?: React.ReactNode;
  moonX?: number;
};

export const Sea: React.FC<SeaP> = ({ t, storm = 0, dawn = 0, x0 = -600, x1 = 2600, flashes = [], rain = 0, fog = 1, mid, back, sky, moonX = 1450 }) => {
  let flash = 0;
  let bolt: number | null = null;
  flashes.forEach((ft, i) => {
    const dt = t - ft;
    if (dt >= 0 && dt < 0.9) {
      flash = Math.max(flash, Math.exp(-dt * 6) * (0.75 + 0.25 * Math.sin(dt * 60)));
      if (dt < 0.22) bolt = i;
    }
  });
  return (
    <g>
      <rect x={x0} y={-900} width={x1 - x0} height={1700} fill="url(#gNight)" />
      <rect x={x0} y={-900} width={x1 - x0} height={1700} fill="url(#gDawn)" opacity={dawn} />
      {Array.from({ length: 70 }).map((_, i) => (
        <circle
          key={i}
          cx={x0 + rnd(i) * (x1 - x0)}
          cy={-300 + rnd(i + 100) * 760}
          r={1.5 + rnd(i + 7) * 2.2}
          fill="#fff"
          opacity={(0.35 + 0.65 * Math.abs(Math.sin(t * 1.1 + i))) * (1 - storm) * (1 - dawn)}
        />
      ))}
      <g opacity={(1 - storm) * (1 - dawn * 0.7)}>
        <circle cx={moonX} cy={170} r={230} fill="url(#gMoon)" />
        <circle cx={moonX} cy={170} r={62} fill="#fdf5d6" />
        <circle cx={moonX - 18} cy={156} r={12} fill="#efe3bb" />
        <circle cx={moonX + 20} cy={190} r={8} fill="#efe3bb" />
      </g>
      {sky}
      {/* storm clouds */}
      {storm > 0.01 ? (
        <g opacity={storm}>
          <rect x={x0} y={-900} width={x1 - x0} height={1700} fill="#0b0f1e" opacity={0.78} />
          {Array.from({ length: 14 }).map((_, i) => (
            <ellipse
              key={i}
              cx={x0 + ((rnd(i + 200) * (x1 - x0) + t * (30 + i * 4)) % (x1 - x0))}
              cy={-60 + rnd(i + 300) * 300}
              rx={260 + rnd(i) * 200}
              ry={90 + rnd(i + 5) * 50}
              fill={i % 2 ? "#1c2236" : "#252c44"}
            />
          ))}
        </g>
      ) : null}
      {bolt !== null ? (
        <path
          d={`M${500 + rnd(bolt + 1) * 1000} -100 l-40 190 l60 -20 l-70 230 l50 -14 l-60 190`}
          stroke="#fff"
          strokeWidth={9}
          strokeLinejoin="round"
          fill="none"
        />
      ) : null}
      {back}
      {/* fog bands */}
      {[0, 1, 2].map((i) => (
        <rect key={i} x={x0} y={430 + i * 70} width={x1 - x0} height={220} fill="url(#gFog)" opacity={(0.5 - i * 0.1) * fog * (1 - storm * 0.6)} />
      ))}
      <WaveLayer layer={0} t={t} storm={storm} x0={x0} x1={x1} fill={COL[0]} />
      <WaveLayer layer={0} t={t} storm={storm} x0={x0} x1={x1} fill={COL_DAWN[0]} opacity={dawn} />
      <WaveLayer layer={1} t={t} storm={storm} x0={x0} x1={x1} fill={COL[1]} />
      <WaveLayer layer={1} t={t} storm={storm} x0={x0} x1={x1} fill={COL_DAWN[1]} opacity={dawn} />
      {mid}
      {[2, 3, 4].map((l) => (
        <g key={l}>
          <WaveLayer layer={l} t={t} storm={storm} x0={x0} x1={x1} fill={COL[l]} />
          <WaveLayer layer={l} t={t} storm={storm} x0={x0} x1={x1} fill={COL_DAWN[l]} opacity={dawn} />
        </g>
      ))}
      {/* foam specks */}
      {Array.from({ length: 26 }).map((_, i) => {
        const fx = x0 + ((rnd(i + 400) * (x1 - x0) + t * 20) % (x1 - x0));
        const l = 2 + (i % 3);
        return <rect key={i} x={fx} y={BASE[l] + waveY(l, fx, t, storm) + 8 + rnd(i) * 40} width={30 + rnd(i) * 40} height={4} rx={2} fill="#fff" opacity={0.16 + storm * 0.2} />;
      })}
      <rect x={x0} y={520} width={x1 - x0} height={300} fill="url(#gFog)" opacity={0.35 * fog * (1 - storm)} />
      {storm > 0.01 ? <rect x={x0} y={-900} width={x1 - x0} height={2700} fill="#05070f" opacity={storm * 0.38} /> : null}
      {rain > 0.01
        ? Array.from({ length: 110 }).map((_, i) => {
            const rx = x0 + ((rnd(i + 500) * (x1 - x0) - t * 500 * (0.8 + rnd(i) * 0.4) + 100000) % (x1 - x0));
            const ry = -300 + ((rnd(i + 600) * 1500 + t * 1900 * (0.8 + rnd(i + 3) * 0.4)) % 1500);
            return <path key={i} d={`M${rx} ${ry} l-16 60`} stroke="#cfe0ff" strokeWidth={3} strokeLinecap="round" opacity={0.45 * rain} />;
          })
        : null}
      {flash > 0.01 ? <rect x={x0} y={-900} width={x1 - x0} height={2700} fill="#eaf0ff" opacity={flash * 0.6} /> : null}
    </g>
  );
};

/* ------------------------------------------------------------ Teacup boat */
export const Teacup: React.FC<{ x: number; y: number; rot?: number; s?: number; children?: React.ReactNode; water?: number; flip?: boolean }> = ({
  x,
  y,
  rot = 0,
  s = 1,
  children,
  flip,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
    <path d="M-104 -66 C-170 -76 -168 6 -84 -8" stroke="#f7f1e3" strokeWidth={18} fill="none" strokeLinecap="round" />
    <ellipse cx={0} cy={-84} rx={112} ry={18} fill="#c9bfa8" />
    <ellipse cx={0} cy={-80} rx={100} ry={12} fill="#7a4a2a" />
    {children}
    <path d="M-112 -84 C-108 -8 -66 22 -40 22 L40 22 C66 22 108 -8 112 -84 C80 -66 -80 -66 -112 -84Z" fill="#f7f1e3" />
    <path d="M-109 -56 C-70 -40 70 -40 109 -56 L106 -40 C70 -24 -70 -24 -106 -40Z" fill={C.door} />
    <path d="M-60 -10 q10 -14 20 0 q-10 14 -20 0Z M40 -10 q10 -14 20 0 q-10 14 -20 0Z M-10 0 q10 -14 20 0 q-10 14 -20 0Z" fill={C.red} opacity={0.8} />
    <ellipse cx={0} cy={24} rx={52} ry={8} fill="#d9d0ba" />
  </g>
);

/* ------------------------------------------------------------ Lighthouse */
export const Lighthouse: React.FC<{ x: number; y: number; t: number; beam?: number; doorOpen?: number; lit?: number; s?: number }> = ({
  x,
  y,
  t,
  beam = 1,
  doorOpen = 0,
  lit = 1,
  s = 1,
}) => {
  const ph = t * 0.9;
  const cs = Math.cos(ph);
  const sn = Math.sin(ph);
  const len = 1500 * Math.abs(cs);
  const dir = cs >= 0 ? 1 : -1;
  const front = sn > 0 ? Math.pow(Math.max(0, 1 - Math.abs(cs) * 2.2), 2) : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* beam */}
      <g transform="translate(0 -640)" opacity={beam}>
        <g transform={`scale(${dir} 1)`}>
          <path d={`M0 -14 L${len} ${-90 - len * 0.06} L${len} ${90 + len * 0.06} L0 14Z`} fill="url(#gBeam)" opacity={0.5} />
        </g>
        <circle r={150 + front * 500} fill="url(#gWhite)" opacity={0.55 + front * 0.45} />
      </g>
      {/* rock */}
      <path d="M-420 60 C-380 -40 -260 -70 -180 -60 C-120 -110 80 -120 150 -70 C260 -90 380 -20 430 60Z" fill="#1b2238" />
      <path d="M-300 60 C-260 0 -160 -30 -60 -20 C40 -40 200 -20 280 60Z" fill="#262f4c" />
      {/* steps */}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={-190 - i * 34} y={-56 + i * 22} width={150} height={24} rx={4} fill="#39425f" />
      ))}
      {/* tower */}
      <clipPath id="lhTower">
        <path d="M-92 -60 L-58 -560 L58 -560 L92 -60Z" />
      </clipPath>
      <g clipPath="url(#lhTower)">
        <rect x={-120} y={-580} width={240} height={540} fill="#f4efe4" />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={-120} y={-500 + i * 170} width={240} height={84} fill={C.red} />
        ))}
        <rect x={20} y={-580} width={120} height={540} fill="#000" opacity={0.14} />
      </g>
      <rect x={-84} y={-584} width={168} height={22} rx={5} fill="#2a3350" />
      <path d="M-78 -584 V-610 H78 V-584" stroke="#2a3350" strokeWidth={6} fill="none" />
      <rect x={-48} y={-690} width={96} height={108} fill="#2a3350" />
      <rect x={-38} y={-680} width={76} height={86} fill="#fff3b8" opacity={0.4 + 0.6 * lit} />
      <path d="M-62 -690 L0 -760 L62 -690Z" fill={C.red} />
      <circle cx={0} cy={-768} r={9} fill="#2a3350" />
      <rect x={-18} y={-380} width={36} height={52} rx={18} fill="#ffd98c" opacity={0.3 + 0.7 * lit} />
      {/* door */}
      <g transform="translate(-44 -196)">
        <Door x={0} y={0} w={88} h={136} open={doorOpen} frame="#39425f" />
      </g>
      {doorOpen > 0.02 ? <ellipse cx={-60} cy={-90} rx={170} ry={150} fill="url(#gGlow)" opacity={doorOpen * 0.7} /> : null}
    </g>
  );
};

/* ----------------------------------------------- Lighthouse interior room */
export const KeeperRoom: React.FC<{ t: number; drawer?: number; children?: React.ReactNode; behindDesk?: React.ReactNode }> = ({ t, drawer = 0, children }) => (
  <g>
    <rect x={-900} y={-600} width={3800} height={1430} fill="#5c4034" />
    {Array.from({ length: 14 }).map((_, r) =>
      Array.from({ length: 22 }).map((__, c) => (
        <rect
          key={`${r}-${c}`}
          x={-700 + c * 150 + (r % 2) * 75}
          y={-240 + r * 76}
          width={142}
          height={68}
          rx={10}
          fill={rnd(r * 31 + c) > 0.5 ? "#6a4b3d" : "#634538"}
          opacity={0.9}
        />
      )),
    )}
    <rect x={-900} y={820} width={3800} height={700} fill="#3a2a22" />
    {Array.from({ length: 6 }).map((_, i) => (
      <rect key={i} x={-900} y={820 + i * i * 10 + i * 22} width={3800} height={3} fill="#291c16" opacity={0.7} />
    ))}
    <rect x={-900} y={812} width={3800} height={12} fill="#2a1c16" />
    {/* porthole window */}
    <g>
      <circle cx={420} cy={360} r={150} fill="#0b1230" />
      <clipPath id="porthole">
        <circle cx={420} cy={360} r={140} />
      </clipPath>
      <g clipPath="url(#porthole)">
        <rect x={270} y={210} width={300} height={300} fill="url(#gNight)" />
        {Array.from({ length: 12 }).map((_, i) => (
          <circle key={i} cx={290 + rnd(i) * 260} cy={230 + rnd(i + 30) * 150} r={2} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t + i)} />
        ))}
        <path d={`M270 ${420 + Math.sin(t) * 6} q75 -24 150 0 t150 0 V520 H270Z`} fill="#344785" />
        <path d={`M270 ${450 + Math.cos(t * 1.2) * 6} q75 -20 150 0 t150 0 V520 H270Z`} fill="#25356b" />
        <path d={`M420 360 L${420 + Math.cos(t * 0.9) * 400} ${200} L${420 + Math.cos(t * 0.9) * 400} 280Z`} fill="#fff2b8" opacity={0.25} />
      </g>
      <circle cx={420} cy={360} r={146} fill="none" stroke="#b08a4a" strokeWidth={16} />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={420 + Math.cos((i * Math.PI) / 2 + 0.78) * 146} cy={360 + Math.sin((i * Math.PI) / 2 + 0.78) * 146} r={7} fill="#7a5a2a" />
      ))}
    </g>
    {/* framed photo of two young friends */}
    <g transform="translate(900 300)">
      <rect x={-92} y={-72} width={184} height={144} rx={6} fill="#7a5a2a" />
      <rect x={-78} y={-58} width={156} height={116} fill="#d9c7a0" />
      <circle cx={-30} cy={2} r={26} fill="#8f8a80" />
      <circle cx={-48} cy={-22} r={9} fill="#8f8a80" />
      <circle cx={-12} cy={-22} r={9} fill="#8f8a80" />
      <rect x={-52} y={-4} width={44} height={10} rx={5} fill="#4a463f" />
      <circle cx={32} cy={2} r={26} fill="#efe9da" />
      <path d="M22 -22 L28 18 M42 -22 L36 18" stroke="#4a463f" strokeWidth={8} />
      <rect x={-78} y={30} width={156} height={28} fill="#b9a67c" />
    </g>
    {/* bookshelf */}
    <g transform="translate(1560 250)">
      <rect x={-170} y={0} width={340} height={14} fill="#3a2418" />
      {Array.from({ length: 10 }).map((_, i) => (
        <rect key={i} x={-160 + i * 32} y={-70 - rnd(i) * 30} width={26} height={70 + rnd(i) * 30} rx={3} fill={["#8f3b34", "#2f4d74", "#c98f28", "#3f7d5a"][i % 4]} />
      ))}
    </g>
    {/* stove with kettle */}
    <g transform="translate(120 820)">
      <rect x={-80} y={-190} width={160} height={190} rx={12} fill="#22232a" />
      <rect x={-56} y={-120} width={112} height={76} rx={8} fill="#ff9a4a" opacity={0.75 + 0.2 * Math.sin(t * 7)} />
      <circle cx={0} cy={-80} r={140} fill="url(#gGlow)" opacity={0.4} />
      <rect x={-18} y={-700} width={36} height={520} fill="#22232a" />
      <path d="M-34 -190 h68 l-8 -44 h-52Z" fill="#b9bfca" />
      <path d="M26 -222 q30 -10 34 -34" stroke="#b9bfca" strokeWidth={8} fill="none" />
      <path d={`M60 -264 q${Math.sin(t * 2) * 10} -20 0 -40`} stroke="#fff" strokeWidth={4} opacity={0.4} fill="none" strokeLinecap="round" />
    </g>
    {/* desk */}
    <g transform="translate(1360 820)">
      <rect x={-250} y={-236} width={500} height={24} rx={6} fill="#8a5a3c" />
      <rect x={-232} y={-212} width={30} height={212} fill="#5a3826" />
      <rect x={202} y={-212} width={30} height={212} fill="#5a3826" />
      <rect x={-202} y={-212} width={404} height={84} fill="#6a432f" />
      <g transform={`translate(${-drawer * 6} ${drawer * 44})`}>
        <rect x={-170} y={-200} width={220} height={62} rx={5} fill="#7a4e36" stroke="#4a2e20" strokeWidth={4} />
        <circle cx={-60} cy={-169} r={9} fill={C.brass} />
      </g>
      {/* desk lamp */}
      <rect x={150} y={-246} width={60} height={10} rx={5} fill="#22232a" />
      <path d="M180 -246 L180 -330 L140 -370" stroke="#22232a" strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M106 -350 L160 -396 L176 -362 L128 -326Z" fill="#3f7d5a" />
      <circle cx={130} cy={-320} r={170} fill="url(#gGlow)" opacity={0.55} />
    </g>
    {children}
    <ellipse cx={1300} cy={420} rx={900} ry={620} fill="url(#gGlow)" opacity={0.18} />
  </g>
);
