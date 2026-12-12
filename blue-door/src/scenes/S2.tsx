import React from "react";
import { Fox, Raccoon } from "../chars";
import { BigLetter, Cafe, Mug, Plane, Stage } from "../sets";
import { back, camAt, CamKey, eout, io, k, L, Q, rnd, shakeAt, useFmt, useT } from "../util";

export const S2: React.FC = () => {
  const t = useT();
  const { vertical } = useFmt();
  const tWalk = Q("s2_walk"), tDoor = Q("s2_door"), tPlane = Q("s2_plane"), tLand = Q("s2_land");
  const tLetter = Q("s2_letter"), tStamp = Q("s2_stamp"), tCrash = Q("s2_crash");
  const c0 = L("s2_c");

  /* camera */
  const KH: CamKey[] = [
    [0, 960, 540, 1.0], [4.6, 960, 520, 1.08], [5.6, 880, 480, 1.75], [c0 - 0.3, 880, 480, 1.85], [c0 + 1.0, 1500, 520, 1.5],
    [tWalk, 1500, 520, 1.6], [tWalk + 1.4, 1280, 560, 1.25], [tDoor + 1, 1400, 560, 1.45], [tPlane + 0.5, 1300, 480, 1.25],
    [tLand, 1290, 580, 1.35], [tLetter - 0.4, 1320, 640, 1.9], [tCrash - 0.05, 1320, 640, 1.9], [tCrash + 0.05, 900, 560, 1.05],
    [tCrash + 1.1, 900, 560, 1.05], [tCrash + 2.6, 470, 540, 1.8], [tCrash + 4.4, 470, 540, 1.9], [tCrash + 5.8, 860, 560, 1.1], [45, 900, 560, 1.04],
  ];
  const KV: CamKey[] = [
    [0, 880, 520, 0.66], [4.6, 880, 500, 0.72], [5.6, 880, 460, 1.05], [c0 - 0.3, 880, 460, 1.1], [c0 + 1.0, 1560, 540, 0.98],
    [tWalk, 1560, 540, 1.02], [tWalk + 1.4, 1400, 560, 0.86], [tDoor + 1, 1440, 560, 1.0], [tPlane + 0.5, 1330, 470, 0.9],
    [tLand, 1310, 580, 0.95], [tLetter - 0.4, 1320, 640, 1.3], [tCrash - 0.05, 1320, 640, 1.3], [tCrash + 0.05, 600, 560, 0.7],
    [tCrash + 2.6, 470, 540, 1.1], [tCrash + 5.8, 700, 560, 0.66], [45, 700, 560, 0.64],
  ];
  const cam = camAt(t, vertical ? KV : KH);

  /* Noodle */
  const w0 = tWalk, w1 = tDoor - 0.5;
  const nx0 = k(t, [w0, w1], [880, 1375], io);
  const recoil = k(t, [tPlane, tPlane + 0.25], [0, 1], eout);
  const pick0 = tLand + 0.5;
  const nx = nx0 - recoil * 60 + k(t, [pick0, pick0 + 0.5], [0, -10]);
  const ny = k(nx0, [1180, 1270], [704, 836]);
  const walking = (t > w0 && t < w1) ? 1 : 0;
  const crouch = k(t, [pick0, pick0 + 0.35, pick0 + 0.7, pick0 + 1.1], [0, 0.55, 0.55, 0], io);
  const hasPlane = t > pick0 + 0.5;
  const wiping = t < w0 - 0.2;
  const afterCrash = t > tCrash;
  const reach = k(t, [w1, w1 + 0.4, tPlane, tPlane + 0.2], [0, 1, 1, 0]);

  /* door */
  const open = k(t, [tDoor, tDoor + 0.9, tPlane + 1.6, tPlane + 3.2], [0, 0.24, 0.24, 0], io);
  const xray = k(t, [c0 + 3.0, c0 + 3.8, c0 + 5.6, c0 + 6.2], [0, 1, 1, 0]);

  /* plane path */
  const u = k(t, [tPlane, tLand], [0, 1]);
  const px = (q: number) => k(q, [0, 0.25, 0.5, 0.78, 1], [1452, 1230, 1110, 1215, 1285]);
  const py = (q: number) => k(q, [0, 0.25, 0.5, 0.78, 1], [560, 400, 340, 600, 806]);
  const prot = (Math.atan2(py(u + 0.02) - py(u - 0.02), px(u + 0.02) - px(u - 0.02)) * 180) / Math.PI;
  const planeVisible = t >= tPlane && !hasPlane;

  /* Brooks */
  const bTurn = tCrash + 5.0;
  const bx = k(t, [bTurn + 0.4, 45], [430, -260]);
  const bWalk = t > bTurn + 0.4 ? 0.7 : 0;
  const cupY = k(t, [tCrash - 0.32, tCrash], [640, 826], (n) => n * n);

  /* letter close-up */
  const lIn = k(t, [tLetter, tLetter + 0.6], [0, 1], back);
  const letterOn = t >= tLetter && t < tCrash;

  return (
    <Stage
      cam={{ ...cam, cy: cam.cy + shakeAt(t, tCrash, 8, 0.4) }}
      fade={Math.max(k(t, [0, 0.6], [1, 0]), k(t, [44.1, 45], [0, 1]))}
      overlay={
        letterOn ? (
          <g>
            <rect x={-2000} y={-2000} width={4000} height={4000} fill="#04060f" opacity={0.62 * Math.min(1, lIn)} />
            <g transform={`translate(0 ${(1 - lIn) * 500 + 10}) rotate(${-3 + (1 - lIn) * 14}) scale(${vertical ? 1.02 : 1.2})`}>
              <BigLetter reveal={k(t, [tLetter + 0.7, L("s2_g") - 0.4], [0, 1])} stamp={k(t, [tStamp, tStamp + 0.3], [0, 1])} />
            </g>
          </g>
        ) : null
      }
    >
      <Cafe
        t={t}
        lamps={k(t, [Q("s2_lamps"), Q("s2_lamps") + 0.12, Q("s2_lamps") + 0.2, Q("s2_lamps") + 0.5], [0.14, 0.8, 0.5, 1])}
        door={{ open, light: open > 0 ? Math.min(1, open * 5) : 0, under: k(t, [tDoor - 2, tDoor, tPlane + 3.2, tPlane + 5], [0, 0.5, 0.5, 0.15]), xray }}
        behind={
          <>
            <Fox
              x={nx}
              y={ny}
              t={t}
              walk={walking}
              flip={t > pick0 - 0.3 && t < tCrash ? true : afterCrash ? true : false}
              mood={afterCrash ? "sad" : t > tPlane && t < tLand + 0.3 ? "shock" : wiping ? "happy" : "neutral"}
              look={t > tPlane && t < tLand ? [(px(u) - nx) / 200, (py(u) - 600) / 200] : afterCrash ? [-1, 0] : [0, 0]}
              armF={wiping ? 78 + Math.sin(t * 7) * 14 : reach > 0 ? 6 + reach * 96 : hasPlane ? 70 : undefined}
              armB={wiping ? 70 : undefined}
              crouch={crouch}
              held={hasPlane ? <Plane x={8} y={-6} rot={-14} s={0.7} glow={0.5} /> : wiping ? <Mug x={-22} y={12} s={0.9} /> : undefined}
              headTilt={wiping ? Math.sin(t * 1.6) * 4 : 0}
            />
          </>
        }
      >
        {planeVisible ? <Plane x={px(u)} y={py(u)} rot={u >= 1 ? 8 : prot + 180} glow={0.6} /> : null}
        {planeVisible && u < 1
          ? [1, 2, 3, 4].map((i) => (
              <circle key={i} cx={px(u - i * 0.03)} cy={py(u - i * 0.03)} r={7 - i} fill="#ffe9a8" opacity={0.5 - i * 0.1} />
            ))
          : null}
        {/* Brooks */}
        {t > tCrash - 1.2 ? (
          <g>
            <Raccoon
              x={bx}
              y={846}
              s={1.08}
              t={t}
              flip={t > bTurn}
              walk={bWalk}
              mood={t < tCrash + 3.6 ? "shock" : "sad"}
              armF={t < tCrash - 0.3 ? 70 : k(t, [tCrash - 0.3, tCrash + 0.4], [70, 30])}
              look={t < bTurn ? [1, 0] : [0, 0.6]}
              headTilt={t > bTurn - 0.9 ? k(t, [bTurn - 0.9, bTurn], [0, 10]) : 0}
            />
            {t < tCrash ? (
              <Mug x={510} y={cupY} s={1.1} />
            ) : (
              <g>
                <ellipse cx={520} cy={842} rx={k(t, [tCrash, tCrash + 0.6], [10, 74], eout)} ry={k(t, [tCrash, tCrash + 0.6], [3, 13], eout)} fill="#6b3d22" opacity={0.75} />
                {Array.from({ length: 9 }).map((_, i) => {
                  const d = Math.min(1, (t - tCrash) / 0.5);
                  const a = rnd(i + 3) * Math.PI;
                  const r = 30 + rnd(i) * 90;
                  return (
                    <path
                      key={i}
                      d="M-9 5 L0 -9 L10 6Z"
                      fill="#fbf6ea"
                      transform={`translate(${520 + Math.cos(a) * r * d} ${838 - Math.sin(a) * 60 * Math.sin(d * Math.PI) + rnd(i + 9) * 10}) rotate(${rnd(i) * 360 + d * 200})`}
                    />
                  );
                })}
              </g>
            )}
          </g>
        ) : null}
      </Cafe>
    </Stage>
  );
};
