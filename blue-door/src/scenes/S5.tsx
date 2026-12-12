import React from "react";
import { BODY, HAND, TITLE } from "../fonts";
import { Badger, Fox, Raccoon } from "../chars";
import { BigLetter, MiniLetter, Mug, Stage } from "../sets";
import { KeeperRoom, Lighthouse, Sea } from "../sea";
import { C, camAt, CamKey, E, eout, io, k, L, Q, rnd, talkAmt, useFmt, useT } from "../util";

/** old-photograph look for memories; origin at screen centre */
const Sepia: React.FC<{ t: number; children: React.ReactNode; year?: string }> = ({ t, children, year = "1974" }) => {
  const { vw, vh } = useFmt();
  return (
    <g>
      <rect x={-2000} y={-2000} width={4000} height={4000} fill="#1c140d" />
      <clipPath id="sepiaClip">
        <rect x={-vw / 2 + 50} y={-vh / 2 + 50} width={vw - 100} height={vh - 100} rx={26} />
      </clipPath>
      <g clipPath="url(#sepiaClip)">
        <rect x={-2000} y={-2000} width={4000} height={4000} fill="#e3cfa0" />
        <g style={{ filter: "sepia(0.8) saturate(0.75) contrast(0.95)" }}>{children}</g>
        <circle r={Math.max(vw, vh) * 0.75} fill="url(#gVig)" />
        {[0, 1, 2].map((i) => (
          <rect key={i} x={-800 + ((rnd(Math.floor(t * 8) + i) * 1600) | 0)} y={-600} width={2} height={1200} fill="#5a4326" opacity={0.25} />
        ))}
      </g>
      <text x={-vw / 2 + 96} y={-vh / 2 + 150} fontFamily={HAND} fontWeight={700} fontSize={92} fill="#5a4326">
        {year}
      </text>
    </g>
  );
};

const Quill = (
  <g transform="rotate(-30)">
    <path d="M0 10 L0 -60" stroke="#5a4326" strokeWidth={4} />
    <path d="M0 -20 C-18 -40 -14 -76 0 -92 C14 -76 18 -40 0 -20Z" fill="#f4efe4" />
  </g>
);

export const S5: React.FC = () => {
  const t = useT();
  const { vertical } = useFmt();
  const a = L("s5_a"), b = L("s5_b"), c = L("s5_c"), d = L("s5_d"), e = L("s5_e"), f = L("s5_f"), g = L("s5_g"), h = L("s5_h"), i = L("s5_i");
  const tDoor = Q("s5_door"), tFlash = Q("s5_flash"), tDrawer = Q("s5_drawer"), st1 = Q("s5_stamp"), st2 = Q("s5_stamp2");
  const iE = E("s5_i");
  const interior = t >= f - 0.6;

  const KH: CamKey[] = interior
    ? [[f - 0.6, 920, 580, 1.4], [f + 3, 1220, 560, 1.7], [g - 0.3, 1250, 580, 1.8], [h - 0.6, 1250, 580, 1.8], [h - 0.1, 1160, 590, 2.6], [i - 0.4, 1160, 590, 2.7], [iE + 1, 900, 590, 1.45], [60, 820, 590, 1.35]]
    : [[0, 1500, 430, 1.6], [a, 1560, 420, 1.8], [b, 1540, 430, 1.9], [b + 2.2, 1575, 455, 2.9], [c - 0.3, 1575, 455, 2.9], [c + 0.3, 1640, 380, 3.0], [d, 1640, 380, 3.15]];
  const KV: CamKey[] = interior
    ? [[f - 0.6, 900, 560, 0.72], [f + 3, 1220, 560, 1.1], [g - 0.3, 1250, 580, 1.2], [h - 0.6, 1250, 580, 1.2], [h - 0.1, 1160, 590, 1.8], [i - 0.4, 1160, 590, 1.9], [iE + 1, 880, 580, 0.78], [60, 860, 570, 0.74]]
    : [[0, 1570, 430, 1.25], [b, 1570, 430, 1.3], [b + 2.2, 1580, 455, 2.0], [c - 0.3, 1580, 455, 2.0], [c + 0.3, 1640, 380, 2.1], [d, 1640, 380, 2.2]];
  const cam = camAt(t, vertical ? KV : KH);

  /* exterior */
  const open = k(t, [tDoor, tDoor + 1.3], [0, 1], io);
  const given = t > b + 2.0;

  /* memories */
  const mem = k(t, [tFlash, tFlash + 0.5, f - 1.0, f - 0.5], [0, 1, 1, 0]);
  const pB = d + 3.7, pC = e + 3.5;
  const oA = k(t, [pB - 0.4, pB], [1, 0]);
  const oB = k(t, [pB - 0.4, pB, pC - 0.4, pC], [0, 1, 1, 0]);
  const oC = k(t, [pC - 0.4, pC], [0, 1]);
  const folded = t > e + 2.7;
  const away = k(t, [pC + 1.5, pC + 4], [0, 1]);

  /* interior */
  const drawer = k(t, [tDrawer, tDrawer + 0.6], [0, 1], eout);
  const hasOwn = t > tDrawer + 1.1;
  const two = k(t, [g - 0.35, g + 0.1, h - 0.7, h - 0.3], [0, 1, 1, 0]);
  const split = k(t, [i - 0.4, i, iE + 0.8, iE + 1.3], [0, 1, 1, 0]);
  const go = k(t, [iE + 1.2, iE + 2.8], [0, 1], io);
  const handed = t > iE + 3.1;
  const leave = k(t, [iE + 4.2, 60], [0, 1]);
  const year = Math.round(k(t, [i + 0.1, i + 3.6], [1974, 2024]));
  const lsc = vertical ? 0.5 : 0.82;
  const lx = vertical ? 200 : 420;
  const pw = vertical ? 340 : 440;
  const px = vertical ? 188 : 260;

  return (
    <Stage
      cam={cam}
      fade={Math.max(k(t, [0, 1], [1, 0]), k(t, [58.8, 60], [0, 1]))}
      overlay={
        <g>
          {mem > 0 ? (
            <g opacity={mem}>
              <Sepia t={t}>
                {/* A: the quarrel */}
                {oA > 0 ? (
                  <g opacity={oA} transform={`scale(${vertical ? 1.05 : 1.75}) translate(0 -20)`}>
                    <rect x={-1200} y={250} width={2400} height={600} fill="#8a6a45" />
                    {Array.from({ length: 16 }).map((_, n) => (
                      <rect key={n} x={-1200 + n * 150} y={250} width={6} height={600} fill="#6a4f32" />
                    ))}
                    <rect x={-1200} y={236} width={2400} height={18} fill="#6a4f32" />
                    <Raccoon x={-190} y={250} s={1.15} t={t} young flip mood="grumpy" armF={78} armB={64} headTilt={-6} />
                    <Badger x={190} y={250} s={1.15} t={t} young mood="grumpy" armF={78} armB={64} headTilt={-6} />
                    <g transform={`translate(0 ${-150 + Math.sin(t * 9) * 6})`} stroke="#3a2a1a" strokeWidth={9} fill="none" strokeLinecap="round">
                      <path d={`M-60 0 q20 -50 50 -10 q30 40 50 -20 q-10 60 -50 40 q-50 -10 -50 -10`} />
                      <path d="M-20 60 l-14 30 l22 -6 l-12 34 M40 50 l8 26" />
                    </g>
                  </g>
                ) : null}
                {/* B: the letter */}
                {oB > 0 ? (
                  <g opacity={oB} transform={`scale(${vertical ? 1.0 : 1.7}) translate(-20 -20)`}>
                    <rect x={-1200} y={-700} width={2400} height={1400} fill="#b79f74" />
                    <rect x={-1200} y={250} width={2400} height={600} fill="#7a5e3e" />
                    <circle cx={250} cy={-20} r={260} fill="url(#gGlow)" opacity={0.8} />
                    <Raccoon x={-150} y={270} s={1.2} t={t} young mood="sad" crouch={0.5} armF={folded ? 60 : 74 + Math.sin(t * 11) * 9} held={folded ? undefined : Quill} look={[0.6, 0.9]} headTilt={8} />
                    <rect x={-330} y={96} width={700} height={24} rx={6} fill="#5a3f26" />
                    <rect x={-300} y={120} width={30} height={160} fill="#4a321e" />
                    <rect x={310} y={120} width={30} height={160} fill="#4a321e" />
                    <rect x={236} y={26} width={26} height={70} fill="#f4efe4" />
                    <path d={`M249 26 q${Math.sin(t * 12) * 5 - 10} -24 0 -40 q12 18 0 40Z`} fill="#ffb347" />
                    {folded ? (
                      <g transform="translate(40 80)"><MiniLetter s={1.9} rot={-3} glow={0.5} /></g>
                    ) : (
                      <g>
                        <rect x={-40} y={84} width={150} height={12} fill="#f4efe4" transform="skewX(-30)" />
                        <path d={`M-30 90 h${k(t, [pB, e + 2.4], [0, 100])}`} stroke="#4a3520" strokeWidth={3} transform="skewX(-30)" />
                      </g>
                    )}
                  </g>
                ) : null}
                {/* C: never sent */}
                {oC > 0 ? (
                  <g opacity={oC} transform={`scale(${vertical ? 1.05 : 1.7}) translate(0 -20)`}>
                    <rect x={-1200} y={-700} width={2400} height={1400} fill="#c9b384" />
                    <rect x={-1200} y={250} width={2400} height={600} fill="#8a6a45" />
                    <g transform="translate(200 250)">
                      <rect x={-12} y={-150} width={24} height={150} fill="#5a3f26" />
                      <rect x={-70} y={-300} width={140} height={160} rx={30} fill="#a8392c" />
                      <rect x={-46} y={-250} width={92} height={12} rx={6} fill="#3a1a14" />
                      <rect x={-40} y={-220} width={80} height={40} rx={4} fill="#f4efe4" opacity={0.8} />
                    </g>
                    <Raccoon
                      x={-60 - away * 520}
                      y={262}
                      s={1.2}
                      t={t}
                      young
                      flip={away > 0}
                      walk={away > 0 ? 0.6 : 0}
                      mood="sad"
                      armF={k(t, [pC, pC + 0.4, pC + 1.0, pC + 1.5], [60, 92, 92, 14], io)}
                      held={<MiniLetter s={1.3} glow={0.4} />}
                      headTilt={k(t, [pC + 0.9, pC + 1.5], [0, 14])}
                      look={[0.4, 0.8]}
                    />
                  </g>
                ) : null}
              </Sepia>
            </g>
          ) : null}
          {two > 0 ? (
            <g opacity={two}>
              <rect x={-2000} y={-2000} width={4000} height={4000} fill="#04060f" opacity={0.7} />
              <g transform={`translate(${-lx} ${(1 - two) * 80}) rotate(-5) scale(${lsc})`}>
                <BigLetter reveal={1} stamp={k(t, [st1, st1 + 0.3], [0, 1])} />
                <text x={0} y={470} textAnchor="middle" fontFamily={BODY} fontWeight={900} fontSize={58} fill={C.cream} transform="rotate(5)">Brooks → Pebble</text>
              </g>
              <g transform={`translate(${lx} ${(1 - two) * 80}) rotate(4) scale(${lsc})`}>
                <BigLetter reveal={1} stamp={k(t, [st1 + 0.3, st1 + 0.6], [0, 1])} to="To: Brooks" lines={["The Blue Door Café"]} tint="#f3ead6" />
                <text x={0} y={470} textAnchor="middle" fontFamily={BODY} fontWeight={900} fontSize={58} fill={C.cream} transform="rotate(-4)">Pebble → Brooks</text>
              </g>
              {t > st2 ? (
                <g transform={`rotate(-8) scale(${k(t, [st2, st2 + 0.25], [1.7, 1], eout) * (vertical ? 0.62 : 1)})`} opacity={k(t, [st2, st2 + 0.15], [0, 1])}>
                  <rect x={-330} y={-78} width={660} height={150} rx={18} fill="none" stroke="#ff6a57" strokeWidth={12} />
                  <text textAnchor="middle" y={42} fontFamily={TITLE} fontWeight={900} fontSize={112} fill="#ff6a57" letterSpacing={4}>NEVER SENT</text>
                </g>
              ) : null}
            </g>
          ) : null}
          {split > 0 ? (
            <g opacity={split}>
              <rect x={-2000} y={-2000} width={4000} height={4000} fill="#04060f" opacity={0.86} />
              <g transform={`scale(${vertical ? 1 : 1.32}) translate(0 ${vertical ? 0 : -20})`}>
              {[-1, 1].map((sd) => (
                <g key={sd} transform={`translate(${sd * px} ${-70 + (1 - split) * 40})`}>
                  <clipPath id={`sp${sd}`}>
                    <rect x={-pw / 2} y={-250} width={pw} height={500} rx={28} />
                  </clipPath>
                  <g clipPath={`url(#sp${sd})`}>
                    <rect x={-400} y={-300} width={800} height={600} fill={sd < 0 ? "#1d2c4d" : "#5c4034"} />
                    <g transform={`translate(${sd * 90} -90)`}>
                      <circle r={84} fill="#0b1230" />
                      <circle cx={20} cy={-16} r={26} fill="#fdf5d6" />
                      <circle r={84} fill="none" stroke={sd < 0 ? "#d8c9a6" : "#b08a4a"} strokeWidth={12} />
                    </g>
                    {sd < 0 ? (
                      <Raccoon x={-40} y={420} s={1.5} t={t} mood="sad" shadow={false} look={[1, -0.3]} />
                    ) : (
                      <Badger x={40} y={420} s={1.5} t={t} flip mood="sad" shadow={false} look={[1, -0.3]} />
                    )}
                    <rect x={-400} y={-300} width={800} height={600} fill="#04060f" opacity={0.18} />
                  </g>
                  <rect x={-pw / 2} y={-250} width={pw} height={500} rx={28} fill="none" stroke={C.cream} strokeWidth={5} opacity={0.6} />
                </g>
              ))}
              <text textAnchor="middle" y={300} fontFamily={TITLE} fontWeight={900} fontSize={vertical ? 110 : 140} fill={C.cream}>{year}</text>
              <text textAnchor="middle" y={370} fontFamily={BODY} fontWeight={700} fontSize={44} fill={C.brass} letterSpacing={6} opacity={k(t, [i + 3.4, i + 3.9], [0, 1])}>
                FIFTY YEARS OF WAITING
              </text>
              </g>
            </g>
          ) : null}
        </g>
      }
    >
      {interior ? (
        <KeeperRoom t={t} drawer={drawer}>
          <Fox
            x={640 - leave * 520}
            y={832}
            t={t}
            scarf={1}
            wind={-0.3}
            wet={0.15}
            flip={leave > 0}
            walk={leave > 0 ? 1 : 0}
            mood={handed ? "happy" : "soft"}
            look={[0.8, 0]}
            armF={handed ? 64 : 72}
            held={handed ? <MiniLetter envelope glow={0.8} s={1.1} /> : <Mug x={0} y={14} s={0.8} steam={1} t={t} />}
          />
          <Badger
            x={1150 - go * 330}
            y={832}
            t={t}
            flip={go > 0}
            walk={go > 0 && go < 1 ? 0.8 : 0}
            mood={t > h - 0.5 ? "sad" : "soft"}
            talk={talkAmt(t, h, E("s5_h"))}
            tear={k(t, [h, h + 2.5, iE + 2, iE + 4], [0, 1, 1, 0])}
            look={t < tDrawer ? [0.5 + Math.sin(t * 2.4) * 0.5, 0.7] : go >= 1 ? [1, 0.2] : [0.3, 0.4]}
            headTilt={t < tDrawer ? 6 : 0}
            armF={go >= 1 && !handed ? 90 : t > tDrawer && t < tDrawer + 1.1 ? 20 : handed ? 20 : 76}
            armB={hasOwn ? 70 : 10}
            held={handed ? undefined : hasOwn ? <MiniLetter envelope glow={0.7} s={1.1} /> : t < tDrawer ? <MiniLetter glow={0.5} s={1.1} /> : undefined}
            heldB={hasOwn ? <MiniLetter glow={0.3} /> : undefined}
          />
        </KeeperRoom>
      ) : (
        <Sea
          t={t + 40}
          moonX={900}
          mid={
            <g>
              <Lighthouse x={1650} y={700} s={2} t={t} doorOpen={open} beam={0.6} />
              <g opacity={k(t, [tDoor + 0.5, tDoor + 1.3], [0, 1])}>
                <Badger
                  x={1650}
                  y={582}
                  s={0.98}
                  t={t}
                  flip
                  shadow={false}
                  mood={t > c - 0.3 ? "sad" : t > b + 2.2 ? "shock" : "neutral"}
                  talk={talkAmt(t, c, E("s5_c"))}
                  look={given ? [0.8, 0.9] : [1, 0.2]}
                  armF={given ? 82 + Math.sin(t * 38) * 2.5 : k(t, [b + 1.4, b + 2.0], [8, 80])}
                  held={given ? <g transform={`translate(${Math.sin(t * 41) * 2} 0)`}><MiniLetter glow={0.8} s={1.1} /></g> : undefined}
                  tear={k(t, [c + 0.5, d], [0, 0.7])}
                />
              </g>
              <Fox
                x={1480}
                y={586}
                s={0.95}
                t={t}
                scarf={1}
                wind={-0.5}
                wet={0.5}
                mood={t > b ? "happy" : "neutral"}
                look={[1, -0.2]}
                armF={given ? 20 : k(t, [b + 0.4, b + 1.0], [10, 92], io)}
                held={!given && t > b + 0.3 ? <MiniLetter glow={0.8} s={1.05} /> : undefined}
              />
            </g>
          }
        />
      )}
    </Stage>
  );
};
