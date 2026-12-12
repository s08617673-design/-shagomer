import React from "react";
import { TITLE } from "../fonts";
import { Fox } from "../chars";
import { Cafe, MiniLetter, Stage } from "../sets";
import { C, camAt, CamKey, E, eout, io, k, L, Q, rnd, talkAmt, useFmt, useT } from "../util";

const Under: React.FC<{ t: number; wipe: number; zoom: number; shine: number }> = ({ t, wipe, zoom, shine }) => {
  const { vw, vh } = useFmt();
  const wx = -330 + wipe * 680;
  return (
    <g>
      <rect x={-2000} y={-2000} width={4000} height={4000} fill="#15100d" />
      {Array.from({ length: 16 }).map((_, i) => (
        <rect key={i} x={-1040 + i * 130} y={-600} width={4} height={1200} fill="#0d0907" />
      ))}
      <rect x={-1200} y={262} width={2400} height={34} fill="#3a2418" />
      <rect x={-1200} y={-360} width={2400} height={28} fill="#2c1b12" />
      {[-820, -690, -560, 560, 700, 830].map((x, i) => (
        <g key={i}>
          <rect x={x - 44} y={262 - 110 - (i % 2) * 40} width={88} height={110 + (i % 2) * 40} rx={12} fill="#2a1d16" stroke="#4a3526" strokeWidth={4} />
          <rect x={x - 30} y={262 - 128 - (i % 2) * 40} width={60} height={20} rx={5} fill="#4a3526" />
        </g>
      ))}
      {/* cobwebs */}
      {[-1, 1].map((sx) => (
        <g key={sx} transform={`translate(${(sx * vw) / 2} ${-vh / 2}) scale(${-sx} 1)`} stroke="#cfc6b8" strokeWidth={2.5} fill="none" opacity={0.35}>
          <path d="M0 0 L260 60 M0 0 L200 170 M0 0 L80 250 M0 0 L20 280" />
          <path d="M90 20 Q80 70 30 100 M170 40 Q150 120 50 180 M240 56 Q200 160 70 240" />
        </g>
      ))}
      <circle cx={k(t, [0, 8], [-160, 60])} cy={-10} r={640} fill="url(#gGlow)" opacity={0.5} />
      <g transform={`scale(${zoom})`}>
        <rect x={-312} y={-108} width={640} height={240} rx={16} fill="#000" opacity={0.4} />
        <rect x={-320} y={-120} width={640} height={240} rx={16} fill="#b98a2e" />
        <rect x={-308} y={-108} width={616} height={216} rx={10} fill={C.brass} />
        <rect x={-296} y={-96} width={592} height={192} rx={6} fill="none" stroke="#9a7426" strokeWidth={3} />
        {[[-290, -92], [290, -92], [-290, 92], [290, 92]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={9} fill="#8a6620" />
            <path d={`M${x - 5} ${y - 5} L${x + 5} ${y + 5}`} stroke="#5a4210" strokeWidth={3} />
          </g>
        ))}
        <g fontFamily={TITLE} fontStyle="italic" fontWeight={600} fontSize={47} fill="#4f3a12" textAnchor="middle">
          <text y={-34}>The door returns</text>
          <text y={22}>what never reached</text>
          <text y={78}>where it was meant to go.</text>
        </g>
        <clipPath id="plq">
          <rect x={-320} y={-120} width={640} height={240} rx={16} />
        </clipPath>
        <g clipPath="url(#plq)">
          {shine > 0 && shine < 1 ? (
            <rect x={-520 + shine * 1000} y={-200} width={90} height={400} fill="#fff" opacity={0.45} transform="skewX(-20)" />
          ) : null}
          {/* dust */}
          {wipe < 1 ? (
            <g>
              <rect x={wx} y={-130} width={700} height={260} fill="#5d4f43" />
              {Array.from({ length: 50 }).map((_, i) => {
                const dx = -320 + rnd(i) * 640;
                return dx > wx ? <circle key={i} cx={dx} cy={-116 + rnd(i + 60) * 232} r={3 + rnd(i + 5) * 9} fill="#73655a" /> : null;
              })}
            </g>
          ) : null}
        </g>
        {wipe > 0 && wipe < 1 ? (
          <g transform={`translate(${wx} ${Math.sin(t * 16) * 70})`}>
            <path d="M0 0 L220 420" stroke={C.fox} strokeWidth={64} strokeLinecap="round" />
            <circle r={44} fill={C.foxDark} />
            {[0, 1, 2, 3].map((i) => (
              <circle key={i} cx={-60 - rnd(i + t) * 50} cy={-40 + i * 30} r={8 + i * 2} fill="#8a7a6c" opacity={0.5} />
            ))}
          </g>
        ) : null}
      </g>
      {Array.from({ length: 22 }).map((_, i) => (
        <circle
          key={i}
          cx={-900 + rnd(i + 20) * 1800 + Math.sin(t * 0.5 + i) * 30}
          cy={-500 + ((rnd(i + 40) * 1000 + t * 14) % 1000)}
          r={2 + rnd(i) * 2.5}
          fill="#ffe9c0"
          opacity={0.35}
        />
      ))}
    </g>
  );
};

export const S3: React.FC = () => {
  const t = useT();
  const { vertical } = useFmt();
  const tDuck = Q("s3_duck"), tWipe = Q("s3_wipe"), tShine = Q("s3_shine"), tScarf = Q("s3_scarf"), tDoor = Q("s3_door");
  const d = L("s3_d"), e = L("s3_e"), f = L("s3_f"), g = L("s3_g");
  const KH: CamKey[] = [
    [0, 900, 520, 1.5], [tDuck, 900, 540, 1.6], [tDuck + 1.4, 880, 700, 2.4], [d - 0.5, 880, 700, 2.4], [d + 0.3, 930, 520, 1.9],
    [e - 0.3, 930, 520, 1.95], [e + 1.2, 1480, 540, 1.4], [e + 3.4, 1480, 540, 1.5], [e + 4.4, 890, 500, 2.1], [g - 0.2, 890, 500, 2.2],
    [g + 1.6, 1100, 540, 1.25], [tDoor, 1380, 560, 1.3], [45, 1520, 560, 1.7],
  ];
  const cam = camAt(t, vertical ? KH.map(([a, x, y, z]) => [a, x, y, z * 0.7] as CamKey) : KH);
  const under = k(t, [tDuck + 0.9, tDuck + 1.5, d - 0.6, d - 0.1], [0, 1, 1, 0]);

  const wStart = tScarf + 1.6, wEnd = tDoor - 0.2;
  const nx0 = k(t, [wStart, wEnd], [880, 1375], io);
  const enter = k(t, [tDoor + 1.5, tDoor + 3.4], [0, 1], io);
  const nx = nx0 + enter * 200;
  const ducked = k(t, [tDuck, tDuck + 0.55, d - 0.5, d + 0.1], [0, 1, 1, 0], io);
  const ny = k(nx0, [1180, 1270], [704, 836]) + ducked * 120 - enter * 14;
  const walking = (t > wStart && t < wEnd) || (enter > 0 && enter < 1) ? 1 : 0;
  const hasLetter = t > tScarf + 1.0;
  const open = k(t, [tDoor, tDoor + 1.5], [0, 1], io);
  const mood = t > e + 3.6 ? "determined" : t > d ? "soft" : "neutral";

  return (
    <Stage
      cam={cam}
      fade={k(t, [0, 0.8], [1, 0])}
      white={k(t, [tDoor + 2.0, tDoor + 3.8], [0, 1])}
      overlay={
        under > 0 ? (
          <g opacity={under}>
            <Under
              t={t - tDuck}
              wipe={k(t, [tWipe, tWipe + 2.6], [0, 1], io)}
              zoom={(vertical ? 0.95 : 1.25) * k(t, [tShine - 1, tShine + 4], [1, 1.22], io)}
              shine={k(t, [tShine + 0.1, tShine + 1.3], [0, 1])}
            />
          </g>
        ) : null
      }
    >
      <Cafe
        t={t}
        lamps={0.85}
        clock={[3, 31]}
        door={{ open, light: Math.min(1, open * 3), under: k(t, [e, e + 1.5], [0.15, 0.5]) + 0.1 * Math.sin(t * 3) }}
        behind={
          <g opacity={(1 - k(enter, [0.55, 1], [0, 1])) * (1 - k(ducked, [0.75, 0.95], [0, 1]))}>
            <Fox
              x={nx}
              y={ny}
              s={1 - enter * 0.16}
              t={t}
              walk={walking}
              mood={mood}
              crouch={ducked}
              talk={talkAmt(t, f, E("s3_f"))}
              scarf={k(t, [tScarf, tScarf + 0.5], [0, 1], eout)}
              wind={-0.4 - open * 0.5}
              armF={
                t < tDuck ? 150 + Math.sin(t * 6) * 12 : t > f && t < E("s3_f") ? 60 + Math.sin(t * 5) * 20 : hasLetter ? 60 : t > tDoor - 0.3 ? 100 : undefined
              }
              headTilt={t < tDuck ? 8 : 0}
              look={t > d && t < e ? [0.8, 0.8] : t > e && t < e + 3.6 ? [1, 0] : [0, 0]}
              held={hasLetter ? <MiniLetter glow={0.7} /> : undefined}
            />
          </g>
        }
      >
        {!hasLetter ? (
          <g transform="translate(985 584)">
            <MiniLetter glow={t > d ? 0.55 + 0.25 * Math.sin(t * 3) : 0.15} rot={-4} s={1.2} />
          </g>
        ) : null}
      </Cafe>
    </Stage>
  );
};
