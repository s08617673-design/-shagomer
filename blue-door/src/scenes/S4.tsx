import React from "react";
import { Fox } from "../chars";
import { Door, DoorLight, MiniLetter, Mug, Stage } from "../sets";
import { boatY, Lantern, Lighthouse, Sea, Teacup, waveSlope, Whale } from "../sea";
import { KnockFx } from "./S1";
import { camAt, CamKey, E, eout, io, k, L, Q, shakeAt, useFmt, useT } from "../util";

const Spoon = (
  <g transform="rotate(20)">
    <path d="M0 -10 L0 78" stroke="#cfd4de" strokeWidth={7} strokeLinecap="round" />
    <ellipse cx={0} cy={92} rx={15} ry={22} fill="#cfd4de" />
  </g>
);

export const S4: React.FC = () => {
  const t = useT();
  const { vertical } = useFmt();
  const a = L("s4_a"), b = L("s4_b"), c = L("s4_c"), d = L("s4_d"), e = L("s4_e"), f = L("s4_f"), g = L("s4_g"), h = L("s4_h"), j = L("s4_j"), kk = L("s4_k");
  const tHop = Q("s4_hop"), giant = Q("s4_giant"), tLight = Q("s4_light"), bump = Q("s4_bump");
  const k1 = Q("s4_k1"), k2 = Q("s4_k2"), k3 = Q("s4_k3");
  const tL = E("s4_b") + 0.6; // launch
  const eE = E("s4_e");

  const storm = k(t, [eE - 0.5, eE + 2.5, giant + 0.6, tLight + 2.5, j + 3], [0, 1, 1, 0.3, 0]);
  const rain = k(t, [eE + 0.8, eE + 2.5, giant + 1.5, tLight + 1.5], [0, 1, 1, 0]);
  const dark = k(t, [giant + 0.35, giant + 0.8, tLight + 1.2, j + 1.2], [0, 1, 1, 0]);
  const flashes = [Q("s4_th1"), Q("s4_th2"), Q("s4_th3"), Q("s4_th4"), Q("s4_th5"), giant + 0.2];
  const sx = k(t, [tL, tL + 2.5, tL + 80], [0, 350, 350 + 77.5 * 300]);

  /* camera */
  const KH: CamKey[] = [
    [0, 480, 520, 1.5], [a + 0.5, 480, 520, 1.5], [a + 5.5, 1050, 520, 1.0], [b, 660, 600, 1.5], [tL, 660, 600, 1.5], [c, 900, 520, 1.15],
    [d, 960, 520, 1.0], [eE, 880, 560, 1.2], [f, 860, 580, 1.35], [g, 820, 540, 1.75], [h, 900, 540, 1.15], [giant, 1000, 520, 1.0],
    [tLight, 1000, 520, 1.0], [j + 2, 1100, 500, 1.0], [kk, 960, 560, 1.2], [bump, 1060, 560, 1.1], [bump + 5, 1380, 470, 1.45],
    [k3 + 0.5, 1420, 440, 1.5], [90, 1560, 260, 1.2],
  ];
  const cam0 = camAt(t, vertical ? KH.map(([q, x, y, z]) => [q, x, y, z * 0.75] as CamKey) : KH);
  const cam = {
    cx: cam0.cx + Math.sin(t * 7.3) * 7 * storm,
    cy: cam0.cy + Math.sin(t * 5.1) * 9 * storm + shakeAt(t, bump, 8, 0.35),
    z: cam0.z,
  };

  /* boat */
  const bx = k(t, [tL, tL + 3, kk, bump], [600, 800, 800, 900], io);
  const lift =
    -90 * Math.max(0, Math.sin(k(t, [h + 0.1, h + 1.3], [0, Math.PI]))) - 140 * Math.max(0, Math.sin(k(t, [h + 1.6, h + 3.0], [0, Math.PI])));
  const by = boatY(bx, t, storm) - 12 + lift;
  const brot = waveSlope(2, bx, t, storm) * 0.9 + storm * Math.sin(t * 2.6) * 12 + shakeAt(t, bump, 6, 0.4);

  /* fox */
  const inCup = t > tHop + 0.8 && t < bump + 0.7;
  const onShore = t <= tHop + 0.8;
  const hopU = k(t, [tHop, tHop + 0.8], [0, 1]);
  const shoreX = k(t, [b + 0.3, tHop], [430, 520], io) + hopU * 80;
  const shoreY = 700 - Math.sin(hopU * Math.PI) * 120 + hopU * 20;
  const out = k(t, [bump + 0.7, bump + 1.5], [0, 1]);
  const up = k(t, [bump + 1.8, bump + 5.2], [0, 1], io);
  const landX = k(out, [0, 1], [bx, 1090]) + up * 400;
  const landY = k(out, [0, 1], [by - 60, 722]) - Math.sin(out * Math.PI) * 130 - up * 134;
  const bailing = t > f && t < g - 0.3;
  const letterUp = t >= g - 0.3 && t < tLight + 3;
  const paddling = t > kk - 0.5 && t < bump;
  const afterStorm = t > tLight;
  const knocking = t > k1 - 0.3 && t < k3 + 0.3;

  /* lighthouse approach */
  const p = k(t, [tLight, bump], [0, 1], io);
  const ls = 0.06 * Math.pow(2.0 / 0.06, p);
  const lx = 1500 + p * 150;
  const ly = 612 + p * 88;
  const lhVisible = t > tLight - 0.2;
  const answered = k(t, [k3 + 0.7, k3 + 1.5], [0, 1]);

  const gx = k(t, [E("s4_h") - 1.6, giant + 0.5], [3100, 760], (n) => n * n);

  return (
    <Stage cam={cam} white={k(t, [0, 2.6], [1, 0])} fade={k(t, [88.4, 90], [0, 1])}>
      <Sea
        t={t}
        storm={storm}
        rain={rain}
        flashes={flashes}
        moonX={1500 - sx * 0.05}
        sky={
          <g>
            <Whale x={1700 - sx * 0.33} y={250} t={t} s={1.2} />
            <Whale x={2900 - sx * 0.33} y={150} t={t} s={0.9} flip />
            <Whale x={3900 - sx * 0.33} y={300} t={t} s={1.4} />
            {[1300, 1650, 2000, 2300, 2700, 3000, 3400, 3800, 4100].map((x, i) => (
              <Lantern key={i} x={x - sx * 0.6} y={300 + ((i * 97) % 260)} t={t} s={0.8 + (i % 3) * 0.25} lit={k(t, [eE - 0.6 + i * 0.22, eE - 0.2 + i * 0.22], [1, 0])} />
            ))}
          </g>
        }
        mid={
          <g>
            {/* shore with the free-standing door */}
            {sx < 2200 ? (
              <g transform={`translate(${-sx} 0)`}>
                <path d="M-800 740 C-300 660 260 660 680 746 L680 1300 L-800 1300Z" fill="#3d4a80" />
                <path d="M-800 740 C-300 660 260 660 680 746" stroke="#7381bd" strokeWidth={10} fill="none" />
                <Door x={90} y={246} w={230} h={452} open={k(t, [0.6, 2.6], [1, 0], io)} frame="#cdbf9f" />
                <DoorLight x={90} y={246} w={230} h={452} open={k(t, [0.6, 2.6], [1, 0], io)} light={k(t, [0.6, 2.6], [1, 0])} under={0.5} floorY={698} />
              </g>
            ) : null}
            {lhVisible ? <Lighthouse x={lx} y={ly} s={ls} t={t - tLight + 1.2} lit={0.6 + 0.4 * answered} beam={k(t, [tLight, tLight + 0.6], [0, 1])} /> : null}
            {answered > 0 ? <ellipse cx={lx} cy={ly - 240} rx={60 * ls} ry={14 * ls} fill="url(#gGlow)" opacity={answered} /> : null}
            {onShore ? (
              <Fox x={shoreX} y={shoreY} s={1.1} t={t} scarf={1} walk={t > b + 0.3 && t < tHop ? 1 : 0} mood={t > b ? "happy" : "shock"} look={t < b ? [1, -0.3] : [0.5, 0.3]} held={undefined} />
            ) : null}
            <Teacup x={bx} y={by} rot={brot} s={1.3}>
              {inCup ? (
                <Fox
                  x={0}
                  y={-8}
                  s={0.86}
                  t={t}
                  shadow={false}
                  scarf={1}
                  wind={k(t, [e, eE + 1], [-0.6, 0.9]) * (afterStorm ? k(t, [tLight, tLight + 3], [1, -0.5]) : 1)}
                  wet={k(t, [eE + 1, eE + 3, j + 4, kk + 4], [0, 1, 1, 0.3])}
                  mood={t < e ? "happy" : t < f ? "shock" : letterUp && !afterStorm ? "determined" : afterStorm ? (t > tLight + 1 ? "happy" : "soft") : "determined"}
                  look={afterStorm ? [1, -0.4] : t < e ? [0.4, -0.3] : [0, 0]}
                  armF={bailing ? 70 + Math.sin(t * 10) * 50 : letterUp ? 168 + Math.sin(t * 9) * 5 * storm : paddling ? 50 + Math.sin(t * 6) * 35 : 30}
                  armB={letterUp ? 150 : bailing ? 40 : 20}
                  held={bailing ? <Mug x={0} y={10} s={0.7} /> : letterUp ? <MiniLetter glow={0.95} s={1.1} /> : paddling ? Spoon : undefined}
                />
              ) : null}
            </Teacup>
            {!onShore && !inCup ? (
              <Fox
                x={landX}
                y={landY}
                s={0.95}
                t={t}
                scarf={1}
                wet={0.3}
                walk={up > 0 && up < 1 ? 1 : 0}
                mood={answered > 0.5 ? "happy" : "neutral"}
                armF={knocking ? 100 + Math.sin(t * 16) * 14 : up >= 1 ? 40 : undefined}
                heldB={<MiniLetter glow={0.6} s={0.9} />}
                armB={30}
              />
            ) : null}
            <KnockFx t={t} at={k1} x={1530} y={380} />
            <KnockFx t={t} at={k2} x={1520} y={440} />
            <KnockFx t={t} at={k3} x={1535} y={500} />
          </g>
        }
      />
      {/* the biggest wave */}
      {t > E("s4_h") - 1.6 && t < tLight + 1.4 ? (
        <g transform={`translate(${gx} ${k(t, [E("s4_h") - 1.6, giant + 0.5], [520, 260], eout)})`}>
          <path d="M-700 1400 C-560 400 -520 -40 -620 -200 C-700 -330 -860 -330 -980 -200 C-900 -420 -620 -540 -420 -420 C-300 -480 -140 -470 0 -470 L4000 -470 L4000 1400Z" fill="#1c2c60" />
          <path d="M-640 -150 C-700 -330 -860 -330 -980 -200 C-900 -420 -620 -540 -420 -420" stroke="#dfe8ff" strokeWidth={24} fill="none" strokeLinecap="round" opacity={0.85} />
          <path d="M-560 300 C-500 100 -520 -20 -560 -110 M-420 500 C-380 200 -400 0 -440 -140" stroke="#3a4f96" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.7} />
        </g>
      ) : null}
      {dark > 0 ? <rect x={-2000} y={-2000} width={6000} height={5000} fill="#04060f" opacity={dark} /> : null}
      {/* the light in the dark */}
      {t > tLight && dark > 0.02 ? (
        <g opacity={Math.min(1, dark * 3)}>
          <circle cx={lx} cy={ly - 640 * ls} r={k(t, [tLight, tLight + 2.5], [10, 240], eout) * (0.85 + 0.15 * Math.sin(t * 4))} fill="url(#gGlow)" />
          <circle cx={lx} cy={ly - 640 * ls} r={k(t, [tLight, tLight + 1.5], [2, 9])} fill="#fff6d0" />
        </g>
      ) : null}
    </Stage>
  );
};
