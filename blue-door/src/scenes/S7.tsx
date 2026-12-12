import React from "react";
import { BODY, TITLE } from "../fonts";
import { Fox } from "../chars";
import { Cafe, Stage } from "../sets";
import { KnockFx } from "./S1";
import { back, C, camAt, CamKey, eout, io, k, L, Q, rnd, shakeAt, useFmt, useT } from "../util";

export const S7: React.FC = () => {
  const t = useT();
  const { vertical } = useFmt();
  const c = L("s7_c"), d = L("s7_d");
  const tick = Q("s7_tick"), k1 = Q("s7_k1"), k2 = Q("s7_k2"), k3 = Q("s7_k3"), cold = Q("s7_cold"), card = Q("s7_card");
  const KH: CamKey[] = [
    [0, 1290, 260, 2.5], [k1 - 0.5, 1290, 260, 2.7], [k1 + 0.1, 1540, 540, 1.5], [cold, 1540, 560, 1.55], [cold + 2.2, 1560, 770, 2.5],
    [c - 0.4, 1560, 770, 2.6], [c + 0.8, 1440, 620, 1.5], [d - 0.2, 1440, 620, 1.55], [d + 2.2, 1500, 580, 2.3], [20, 1500, 580, 2.6],
  ];
  const cam = camAt(t, vertical ? KH.map(([q, x, y, z]) => [q, x, y, z * 0.72] as CamKey) : KH);
  const shake = shakeAt(t, k1) + shakeAt(t, k2) + shakeAt(t, k3) + (t > d ? Math.sin(t * 30) * 1.5 : 0);
  const cg = k(t, [cold - 0.4, cold + 1.5], [0, 1]);
  const awake = t > k1;
  const walk0 = c - 1.6, walk1 = c + 0.4;
  const nx0 = k(t, [walk0, walk1], [880, 1290], io);
  const ny = k(nx0, [1180, 1270], [704, 836]);
  const tc = k(t, [card, card + 0.8], [0, 1], eout);
  return (
    <Stage
      cam={cam}
      fade={Math.max(k(t, [0, 0.8], [1, 0]), k(t, [19.2, 20], [0, 1]))}
      overlay={
        tc > 0 ? (
          <g opacity={tc}>
            <rect x={-2000} y={-2000} width={4000} height={4000} fill="#04060f" opacity={0.8} />
            <g transform={`scale(${k(t, [card, card + 1], [0.88, 1], back)})`}>
              <text textAnchor="middle" y={-20} fontFamily={TITLE} fontStyle="italic" fontWeight={600} fontSize={vertical ? 84 : 128} fill={C.cream}>
                To be continued…
              </text>
              <text textAnchor="middle" y={76} fontFamily={BODY} fontWeight={700} fontSize={vertical ? 40 : 52} fill="#9fd2ff" letterSpacing={4}>
                EPISODE 2 · SUMMER SNOW
              </text>
            </g>
          </g>
        ) : null
      }
    >
      <Cafe
        t={t}
        lamps={0.16}
        fireflies
        clock={[3, t < tick ? 6 : 7]}
        door={{ shake, under: cg * (0.85 + 0.15 * Math.sin(t * 4)), cold: true }}
        behind={
          <Fox
            x={nx0}
            y={ny}
            t={t}
            walk={t > walk0 && t < walk1 ? 1 : 0}
            mood={awake ? (t > c ? "neutral" : "shock") : "soft"}
            blink={awake ? undefined : 1}
            headTilt={awake ? 0 : 12}
            look={t > c ? [0.6, k(t, [c, d], [0.9, -0.2])] : [1, 0]}
            armF={t > walk1 ? 84 : 20}
          />
        }
      >
        {/* calendar: it is July */}
        <g transform="translate(1290 440)">
          <rect x={-56} y={-62} width={112} height={128} rx={6} fill="#fbf6ea" />
          <rect x={-56} y={-62} width={112} height={36} rx={6} fill={C.red} />
          <text textAnchor="middle" y={-36} fontFamily={BODY} fontWeight={900} fontSize={26} fill="#fff">JULY</text>
          <text textAnchor="middle" y={44} fontFamily={TITLE} fontWeight={900} fontSize={64} fill="#2b1d12">17</text>
        </g>
        <KnockFx t={t} at={k1} x={1420} y={500} cold />
        <KnockFx t={t} at={k2} x={1410} y={590} cold />
        <KnockFx t={t} at={k3} x={1425} y={680} cold />
        {/* frost creeping over the floor and the door */}
        <g stroke="#e8f6ff" strokeLinecap="round" fill="none" opacity={0.75}>
          {Array.from({ length: 16 }).map((_, n) => {
            const len = k(t, [cold + n * 0.25, cold + 4 + n * 0.25], [0, 90 + rnd(n) * 150], eout);
            const a = Math.PI * (0.08 + rnd(n + 3) * 0.84);
            const x0 = 1450 + rnd(n + 9) * 240;
            const x1 = x0 - Math.cos(a) * len * 1.6;
            const y1 = 824 + Math.sin(a) * len * 0.45;
            return len > 1 ? (
              <path key={n} d={`M${x0} 824 L${x1} ${y1} M${(x0 + x1) / 2} ${(824 + y1) / 2} l${-len * 0.2} ${-len * 0.04} M${(x0 + x1) / 2} ${(824 + y1) / 2} l${len * 0.1} ${len * 0.12}`} strokeWidth={3} />
            ) : null;
          })}
          {Array.from({ length: 12 }).map((_, n) => {
            const len = k(t, [d - 2 + n * 0.2, d + 3], [0, 80 + rnd(n + 30) * 200], eout);
            const x0 = 1446 + rnd(n + 40) * 250;
            return len > 1 ? (
              <path key={n} d={`M${x0} 820 l${(rnd(n) - 0.5) * 40} ${-len} m0 ${len * 0.4} l-18 -22 m18 ${-len * 0.1} l16 -20`} strokeWidth={3} opacity={0.8} />
            ) : null;
          })}
        </g>
        {/* snow drift */}
        <ellipse cx={1570} cy={830} rx={k(t, [cold + 1, 19], [0, 230])} ry={k(t, [cold + 1, 19], [0, 30])} fill="#f4fbff" />
        {Array.from({ length: 70 }).map((_, n) => {
          const age = t - (cold + n * 0.1);
          if (age < 0) return null;
          const rise = Math.sin(Math.min(age, 1.4) / 1.4 * (Math.PI / 2)) * (50 + rnd(n) * 260);
          const fall = Math.max(0, age - 1.4) * 34;
          const y = Math.min(832 + rnd(n + 7) * 30, 818 - rise + fall);
          const x = 1450 + rnd(n + 11) * 240 - age * (30 + rnd(n + 5) * 70) + Math.sin(age * 3 + n) * 14;
          return <circle key={n} cx={x} cy={y} r={3 + rnd(n + 2) * 4} fill="#fff" opacity={Math.min(1, age * 3) * 0.95} />;
        })}
      </Cafe>
    </Stage>
  );
};
