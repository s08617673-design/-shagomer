import React from "react";
import { Badger, Fox, Raccoon } from "../chars";
import { BigLetter, Bistro, Cafe, Door, DoorLight, MiniLetter, Mug, Stage, Stool } from "../sets";
import { boatY, Sea, Teacup, waveSlope } from "../sea";
import { camAt, CamKey, eout, io, k, L, Q, rnd, talkAmt, useFmt, useT } from "../util";

export const S6: React.FC = () => {
  const t = useT();
  const { vertical } = useFmt();
  const c = L("s6_c"), d = L("s6_d"), e = L("s6_e"), f = L("s6_f"), g = L("s6_g"), h = L("s6_h"), i = L("s6_i"), j = L("s6_j");
  const tDoor = Q("s6_door"), tPlace = Q("s6_place"), tOpen = Q("s6_open"), tHug = Q("s6_hug"), cup1 = Q("s6_cup1"), cup2 = Q("s6_cup2");
  const tB = 7.2;
  const vz = vertical ? 0.72 : 1;

  if (t < tB) {
    const bx = k(t, [0, tB], [1500, 760], eout);
    const cam = camAt(t, [[0, 1100, 540, 1.15 * vz], [tB, 720, 540, 1.3 * vz]]);
    const sh = k(t, [0, tB], [-520, 0], eout);
    return (
      <Stage cam={cam} fade={k(t, [0, 1], [1, 0])} white={k(t, [6.0, tB], [0, 1])}>
        <Sea
          t={t + 20}
          dawn={0.3}
          moonX={1500}
          mid={
            <g>
              <circle cx={1820 - t * 12} cy={612} r={46} fill="url(#gGlow)" opacity={0.75} />
              <circle cx={1820 - t * 12} cy={612} r={4} fill="#fff3c4" />
              <g transform={`translate(${sh} 0)`}>
                <path d="M-800 740 C-300 660 260 660 680 746 L680 1300 L-800 1300Z" fill="#4a4f8a" />
                <path d="M-800 740 C-300 660 260 660 680 746" stroke="#8a86c0" strokeWidth={10} fill="none" />
                <Door x={90} y={246} w={230} h={452} open={k(t, [3.5, 5.5], [0, 1], io)} />
                <DoorLight x={90} y={246} w={230} h={452} open={k(t, [3.5, 5.5], [0, 1], io)} light={k(t, [3.5, 5.5], [0, 1])} under={0.6} floorY={698} />
              </g>
              <Teacup x={bx} y={boatY(bx, t + 20, 0) - 12} rot={waveSlope(2, bx, t + 20, 0)} s={1.3} flip>
                <Fox x={0} y={-8} s={0.86} t={t} shadow={false} scarf={1} wind={-0.7} mood="happy" armF={70} held={<MiniLetter envelope glow={0.9} s={1.1} />} />
              </Teacup>
            </g>
          }
        />
      </Stage>
    );
  }

  /* ---- café ---- */
  const KH: CamKey[] = [
    [tB, 900, 560, 1.1], [tDoor, 1000, 560, 1.2], [c, 1120, 560, 1.5], [d - 0.4, 1100, 560, 1.6], [d + 0.4, 1010, 545, 2.3], [e - 0.3, 1010, 545, 2.4],
    [e + 1.2, 1150, 560, 1.25], [f + 2.6, 1380, 560, 1.4], [g, 1470, 540, 1.75], [i - 0.8, 1475, 535, 1.9], [i + 0.9, 900, 560, 1.12],
    [j, 860, 560, 1.12], [j + 4.5, 720, 570, 1.25], [65, 760, 560, 1.12],
  ];
  const cam = camAt(t, vertical ? KH.map(([q, x, y, z]) => [q, x, y, z * 0.72] as CamKey) : KH);
  const dawn = k(t, [28, 62], [0, 0.9]);

  /* Noodle: comes in through the door, leaves the letter, then goes back behind the counter */
  const nIn = k(t, [tDoor + 0.3, tDoor + 0.8], [0, 1]);
  const front = t < d + 0.8;
  const serve = k(t, [tHug + 0.6, cup1 - 0.4], [0, 1], io);
  const ret = k(t, [cup2 + 0.7, cup2 + 3.6], [0, 1], io);
  const nxF = k(t, [tDoor + 0.8, tDoor + 2.6], [1470, 1240], io);
  const nxB = 760 - serve * 310 + ret * 310;
  const nyB = k(nxB, [470, 560], [838, 704]);
  const nWalk = (t > tDoor + 0.8 && t < tDoor + 2.6) || (serve > 0 && serve < 1) || (ret > 0 && ret < 1) ? 1 : 0;
  const placed = t > tPlace;

  /* Brooks */
  const taken = t > d - 0.6;
  const stand = k(t, [e + 0.6, e + 1.6], [0, 1], io);
  const toDoor = k(t, [f - 1.4, f + 2.6], [0, 1], io);
  const step = k(t, [h + 1.2, h + 2.6], [0, 1], io);
  const hug = k(t, [tHug, tHug + 0.7, j - 1.6, j - 1.0], [0, 1, 1, 0], io);
  const toTable = k(t, [j - 1.0, j + 4.0], [0, 1], io);
  const bx = 950 + toDoor * 425 + step * 62 - toTable * 1237;
  const by = 800 + stand * 46;
  const glassesOff = t > d + 2.0 && t < e + 0.5;
  const open = k(t, [tOpen, tOpen + 2.0], [0, 1], io);
  const noodleDoor = k(t, [tDoor, tDoor + 0.6, tDoor + 1.4, tDoor + 2.3], [0, 0.5, 0.5, 0], io);

  /* Pebble */
  const pIn = k(t, [tOpen + 1.0, tOpen + 2.2], [0, 1]);
  const px = 1580 - step * 62 - toTable * 1048;
  const atTable = toTable >= 1;

  const letterShow = k(t, [d + 0.3, d + 0.8, e - 0.9, e - 0.4], [0, 1, 1, 0]);

  return (
    <Stage
      cam={cam}
      white={k(t, [tB, tB + 1.2], [1, 0])}
      fade={k(t, [63.2, 65], [0, 1])}
      overlay={
        letterShow > 0 && !vertical ? (
          <g opacity={letterShow} transform={`translate(${560 + (1 - letterShow) * 80} 0) rotate(4) scale(0.72)`}>
            <BigLetter
              reveal={k(t, [d + 0.5, d + 3.4], [0, 1])}
              to="Dear Brooks,"
              lines={["I'm sorry too.", "I should have", "written first."]}
              body={["I miss my friend.", "— Pebble"]}
              tint="#f3ead6"
              stamp={k(t, [d + 3.4, d + 3.7], [0, 1])}
            />
          </g>
        ) : null
      }
    >
      <Cafe
        t={t}
        lamps={0.32 + dawn * 0.3}
        dawn={dawn}
        clock={[5, 40]}
        noCounterItems
        door={{ open: Math.max(open, noodleDoor), light: Math.max(open, Math.min(1, noodleDoor * 2)), under: 0.4 }}
        behind={
          !front ? (
            <Fox
              x={nxB}
              y={nyB}
              t={t}
              scarf={1}
              wind={0.4}
              flip={(serve > 0 && ret <= 0) || (t > e && t < g && serve <= 0 ? false : false)}
              walk={nWalk}
              mood={t > g ? "happy" : "soft"}
              look={serve > 0 ? [0.5, 0] : [1, 0.1]}
              armF={serve > 0 && t < cup1 ? 70 : undefined}
              armB={serve > 0 && t < cup2 ? 70 : undefined}
              held={serve > 0 && t < cup1 ? <Mug x={0} y={12} s={0.85} steam={0.8} t={t} /> : undefined}
              heldB={serve > 0 && t < cup2 ? <Mug x={0} y={12} s={0.85} steam={0.8} t={t} /> : undefined}
            />
          ) : null
        }
      >
        <Stool x={950} />
        {placed && !taken ? (
          <g transform="translate(1120 584)"><MiniLetter envelope glow={0.7} rot={-5} s={1.2} /></g>
        ) : null}
        {/* Pebble */}
        {pIn > 0 ? (
          <g opacity={pIn}>
            <Badger
              x={px}
              y={828}
              s={1.05}
              t={t}
              flip={!atTable || true}
              walk={(step > 0 && step < 1) || (toTable > 0 && toTable < 1) ? 0.8 : 0}
              mood={hug > 0.3 || atTable ? "happy" : "soft"}
              blink={hug > 0.5 ? 1 : undefined}
              tear={k(t, [g, h + 2, tHug + 3, j], [0, 0.8, 0.8, 0])}
              armF={hug > 0 ? 20 + hug * 80 : atTable ? 30 : undefined}
              armB={hug > 0 ? 20 + hug * 70 : undefined}
              headTilt={hug * 12}
              talk={atTable ? talkAmt(t, j + 5.6, j + 7.2) : 0}
              look={[1, 0]}
            />
          </g>
        ) : null}
        {/* Brooks */}
        <Raccoon
          x={bx}
          y={by}
          s={1.08}
          t={t}
          flip={(t < tPlace + 0.8 && t > tB) || (toTable > 0 && toTable < 1)}
          crouch={0.45 * (1 - stand)}
          walk={(toDoor > 0 && toDoor < 1) || (step > 0 && step < 1) ? 0.6 : toTable > 0 && toTable < 1 ? 0.8 : 0}
          mood={hug > 0.3 || atTable ? "happy" : t > g - 1 ? "soft" : t > d ? "sad" : "grumpy"}
          blink={hug > 0.5 ? 1 : undefined}
          glasses={!glassesOff}
          tear={k(t, [d + 2.2, d + 4, e + 2, e + 4, g, h + 2, tHug + 3, j], [0, 1, 1, 0, 0, 0.9, 0.9, 0])}
          look={taken && t < e ? [0.4, 0.9] : t > g - 1 && toTable <= 0 ? [1, 0] : [0.3, 0.2]}
          headTilt={taken && t < e ? 8 : hug * 12}
          armF={hug > 0 ? 20 + hug * 80 : taken && t < e + 0.6 ? 78 : toDoor >= 1 && t < tOpen + 1.2 ? 100 : atTable ? 30 : undefined}
          armB={hug > 0 ? 20 + hug * 70 : glassesOff ? 60 : undefined}
          held={taken && t < e + 0.6 ? <MiniLetter glow={0.75} s={1.15} /> : undefined}
          talk={atTable ? talkAmt(t, j + 4.2, j + 5.4) : 0}
        />
        {/* hug sparkles */}
        {hug > 0
          ? Array.from({ length: 14 }).map((_, n) => {
              const age = ((t - tHug) * 0.35 + rnd(n)) % 1;
              return (
                <circle key={n} cx={1480 + (rnd(n + 20) - 0.5) * 340} cy={760 - age * 420} r={3 + rnd(n + 3) * 4} fill="#ffe9a8" opacity={hug * Math.sin(age * Math.PI) * 0.8} />
              );
            })
          : null}
        {/* Noodle while he is in front of the counter */}
        {front && nIn > 0 ? (
          <g opacity={nIn}>
            <Fox
              x={nxF}
              y={838}
              t={t}
              scarf={1}
              wind={0.4}
              flip
              walk={nWalk}
              mood="soft"
              look={[0.6, 0]}
              armF={!placed ? k(t, [tPlace - 0.6, tPlace], [60, 96]) : undefined}
              held={!placed ? <MiniLetter envelope glow={0.8} s={1.1} /> : undefined}
            />
          </g>
        ) : null}
        <Bistro x={330} />
        {t > cup1 ? <Mug x={286} y={698} steam={1} t={t} /> : null}
        {t > cup2 ? <Mug x={374} y={698} steam={1} t={t + 1} /> : null}
      </Cafe>
    </Stage>
  );
};
