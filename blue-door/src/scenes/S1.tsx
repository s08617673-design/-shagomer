import React from "react";
import { BODY, HAND, TITLE } from "../fonts";
import { Fox } from "../chars";
import { Cafe, Stage } from "../sets";
import { back, C, camAt, CamKey, eout, k, Q, shakeAt, useFmt, useT } from "../util";

export const KnockFx: React.FC<{ t: number; at: number; x: number; y: number; big?: boolean; cold?: boolean }> = ({ t, at, x, y, big, cold }) => {
  const d = t - at;
  if (d < 0 || d > 0.45) return null;
  const p = d / 0.45;
  const s = big ? 1.9 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - p}>
      {[-50, -20, 10, 40].map((a, i) => (
        <path
          key={i}
          d={`M${-(34 + p * 30) * Math.cos((a * Math.PI) / 180)} ${(34 + p * 30) * Math.sin((a * Math.PI) / 180)} L${-(64 + p * 46) * Math.cos((a * Math.PI) / 180)} ${(64 + p * 46) * Math.sin((a * Math.PI) / 180)}`}
          stroke={cold ? "#d6efff" : "#ffe9a8"}
          strokeWidth={7}
          strokeLinecap="round"
        />
      ))}
      <text x={-120} y={-40} fontFamily={HAND} fontWeight={700} fontSize={54} fill={cold ? "#d6efff" : "#ffe9a8"} transform="rotate(-10)">
        knock
      </text>
    </g>
  );
};

export const S1: React.FC = () => {
  const t = useT();
  const { vertical, vw } = useFmt();
  const k1 = Q("s1_k1"), k2 = Q("s1_k2"), k3 = Q("s1_k3"), big = Q("s1_big"), title = Q("s1_title");
  const KH: CamKey[] = [[0, 1000, 520, 1.05], [4.6, 1340, 440, 1.55], [6.6, 1470, 520, 1.6], [big - 0.2, 1540, 560, 2.0], [15, 1560, 560, 2.3]];
  const KV: CamKey[] = [[0, 1420, 480, 0.8], [4.6, 1440, 470, 1.0], [6.6, 1500, 540, 1.1], [big - 0.2, 1560, 560, 1.3], [15, 1570, 560, 1.5]];
  const cam = camAt(t, vertical ? KV : KH);
  const shake = shakeAt(t, k1) + shakeAt(t, k2) + shakeAt(t, k3) + shakeAt(t, big, 18, 0.6);
  const under = k(t, [big, big + 0.15, big + 1.2, 15], [0, 1, 0.45, 0.6]) + (t > big ? 0.12 * Math.sin(t * 5) : 0);
  const tc = k(t, [title, title + 0.9], [0, 1], eout);
  const camShake = shakeAt(t, big, 10, 0.5);
  return (
    <Stage
      cam={{ ...cam, cy: cam.cy + camShake }}
      fade={Math.max(k(t, [0, 0.9], [1, 0]), k(t, [14.2, 15], [0, 1]))}
      overlay={
        <g>
          <g opacity={k(t, [1.4, 2.0, 6.2, 6.8], [0, 1, 1, 0])}>
            <text x={-vw / 2 + (vertical ? 50 : 110)} y={vertical ? -330 : 410} fontFamily={TITLE} fontWeight={900} fontSize={vertical ? 110 : 130} fill={C.cream}>
              3:07
              <tspan fontSize={vertical ? 44 : 52} fontFamily={BODY} fontWeight={700} dx={14} fill={C.brass}>AM</tspan>
            </text>
          </g>
          {tc > 0 ? (
            <g opacity={tc}>
              <rect x={-2000} y={-2000} width={4000} height={4000} fill="#04060f" opacity={0.74} />
              <g transform={`scale(${k(t, [title, title + 1.1], [0.86, 1], back)})`}>
                <text textAnchor="middle" y={vertical ? -30 : -10} fontFamily={TITLE} fontWeight={900} fontSize={vertical ? 94 : 170} fill={C.cream}>
                  The Blue Door
                </text>
                <rect x={-60} y={vertical ? 14 : 44} width={120} height={6} rx={3} fill={C.door} />
                <text textAnchor="middle" y={vertical ? 96 : 140} fontFamily={BODY} fontWeight={700} fontSize={vertical ? 44 : 56} fill={C.brass} letterSpacing={4}>
                  EPISODE 1 · 50 YEARS LATE
                </text>
              </g>
            </g>
          ) : null}
        </g>
      }
    >
      <Cafe
        t={t}
        lamps={0.14}
        clock={[3, t < 2.4 ? 6 : 7]}
        door={{ shake, under }}
        behind={<Fox x={880} y={704} t={t} mood="soft" blink={1} headTilt={12} armF={20} />}
      >
        <KnockFx t={t} at={k1} x={1420} y={500} />
        <KnockFx t={t} at={k2} x={1410} y={590} />
        <KnockFx t={t} at={k3} x={1425} y={680} />
        <KnockFx t={t} at={big} x={1400} y={560} big />
      </Cafe>
    </Stage>
  );
};
