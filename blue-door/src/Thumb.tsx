import React from "react";
import { Fox } from "./chars";
import { TITLE } from "./fonts";
import { Cafe, MiniLetter, Stage } from "./sets";

/** Cover: the fox with the glowing letter in front of the half-open blue door. */
export const Thumb: React.FC = () => (
  <Stage
    cam={{ cx: 1180, cy: 560, z: 1.5 }}
    vignette={false}
    overlay={
      <g>
        <defs>
          <linearGradient id="thumbShade" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#040816" stopOpacity={0.94} />
            <stop offset="0.6" stopColor="#040816" stopOpacity={0.6} />
            <stop offset="1" stopColor="#040816" stopOpacity={0} />
          </linearGradient>
        </defs>
        <rect x={-960} y={-540} width={1150} height={1080} fill="url(#thumbShade)" />
        <g transform="translate(-900 20) rotate(-4)" fontFamily={TITLE} fontWeight={900} stroke="#0a0f24" strokeWidth={26} strokeLinejoin="round" paintOrder="stroke">
          <text y={-190} fontSize={176} fill="#fff1dc">50 YEARS</text>
          <text y={100} fontSize={310} fill="#ffd24a">LATE</text>
        </g>
      </g>
    }
  >
    <Cafe t={1.2} lamps={0.3} door={{ open: 0.62, light: 1, under: 0.8 }} clock={[3, 7]} />
    <ellipse cx={1440} cy={600} rx={330} ry={380} fill="url(#gGlow)" opacity={0.5} />
    <circle cx={1520} cy={720} r={250} fill="url(#gGlow)" opacity={0.55} />
    <Fox
      x={1350}
      y={950}
      s={1.7}
      t={1.2}
      scarf={1}
      wind={-0.7}
      mood="shock"
      look={[-0.6, -0.2]}
      armF={112}
      armB={12}
      blink={0}
      held={<MiniLetter glow={1} s={1.9} rot={-10} />}
    />
  </Stage>
);
