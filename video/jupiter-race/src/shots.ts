import * as THREE from "three";
import { LANE } from "./world";

export const FPS = 30;
export const DURATION = 450;
export const CUTS = [105, 210, 315]; // same cut points as the original edit

export type CarState = { th: number; r: number };
export type Shot = {
  m4: CarState;
  sl: CarState;
  scale: number; // car size multiplier (wide shots exaggerate the cars)
  speed: number; // apparent ground speed for dust, units/s (car-local)
  dustLen: number;
  dustSize: number;
  spotAz: number; // world azimuth of the Great Red Spot in this shot
  trail: number;
  cam: { pos: THREE.Vector3; target: THREE.Vector3; roll: number; fov: number };
};

const DEG = Math.PI / 180;
const ease = (u: number) => u * u * (3 - 2 * u);

// Point in the moving frame of a car on the ring: x = towards Jupiter, y = up, z = direction of travel
export const ringLocal = (th: number, r: number, x: number, y: number, z: number) => {
  const c = Math.cos(th);
  const s = Math.sin(th);
  return new THREE.Vector3(r * c - c * x - s * z, y, r * s - s * x + c * z);
};

export const getShot = (frame: number): Shot => {
  const W = 0.335; // rad/s on the ring ~ 59 units/s
  if (frame < CUTS[0]) {
    // A — wide establishing shot: the whole planet, cars streaking along the ring
    const u = frame / CUTS[0];
    const th = (-72 + 64 * (0.15 * u + 0.85 * ease(u) * 0.6 + 0.85 * u * 0.4)) * DEG;
    const az = (-14 + 10 * u) * DEG;
    const el = (27 - 3 * u) * DEG;
    const dist = 790 - 190 * ease(u);
    const pos = new THREE.Vector3(Math.cos(az) * Math.cos(el) * dist, Math.sin(el) * dist, Math.sin(az) * Math.cos(el) * dist);
    return {
      m4: { th, r: 163 },
      sl: { th: th - (13 - 9 * u) * DEG, r: 191 },
      scale: 10,
      speed: 34,
      dustLen: 2.2,
      dustSize: 0,
      spotAz: 6 * DEG,
      trail: 1,
      cam: { pos, target: new THREE.Vector3(0, -6, 0), roll: (57 - 6 * u) * DEG, fov: 40 },
    };
  }
  if (frame < CUTS[1]) {
    // B — BMW M4 hero shot
    const t = (frame - CUTS[0]) / FPS;
    const u = (frame - CUTS[0]) / (CUTS[1] - CUTS[0]);
    const th = 14 * DEG + W * t;
    const r = LANE + 2.3;
    return {
      m4: { th, r },
      sl: { th: th - (9.5 - 2.5 * u) / LANE, r: LANE - 2.3 },
      scale: 1,
      speed: 59,
      dustLen: 1,
      dustSize: 1,
      spotAz: 40 * DEG,
      trail: 0,
      cam: {
        pos: ringLocal(th, r, -10.2 + 1.4 * u, 2.9 - 0.5 * u, 6.4 - 1.2 * u),
        target: ringLocal(th, r, 0.6, -0.55, -0.2),
        roll: -7 * DEG,
        fov: 38,
      },
    };
  }
  if (frame < CUTS[2]) {
    // C — AMG SL 63 hero shot, low and close
    const t = (frame - CUTS[1]) / FPS;
    const u = (frame - CUTS[1]) / (CUTS[2] - CUTS[1]);
    const th = 44 * DEG + W * t;
    const r = LANE + 2.3;
    return {
      sl: { th, r },
      m4: { th: th - (10.5 - 3.0 * u) / LANE, r: LANE - 2.3 },
      scale: 1,
      speed: 59,
      dustLen: 1,
      dustSize: 1,
      spotAz: 86 * DEG,
      trail: 0,
      cam: {
        pos: ringLocal(th, r, -7.6 + 0.9 * u, 0.55 + 0.2 * u, 5.0 - 0.9 * u),
        target: ringLocal(th, r, 1.0, 2.45, -0.55),
        roll: 7 * DEG,
        fov: 50,
      },
    };
  }
  // D — chase from above: both cars side by side, the ring curving away around Jupiter
  const t = (frame - CUTS[2]) / FPS;
  const u = (frame - CUTS[2]) / (DURATION - CUTS[2]);
  const th = -34 * DEG + W * t;
  const lead = Math.sin(u * Math.PI * 1.5) * 1.6;
  return {
    m4: { th: th + (lead * 0.5) / LANE, r: LANE + 2.3 },
    sl: { th: th - (lead * 0.5) / LANE, r: LANE - 2.3 },
    scale: 1,
    speed: 59,
    dustLen: 1.25,
    dustSize: 1,
    spotAz: 12 * DEG,
    trail: 0,
    cam: {
      pos: ringLocal(th, LANE, -7 - 24 * ease(u), 6.0 + 27 * ease(u), -14 + 8 * ease(u)),
      target: ringLocal(th, LANE, 5.5 + 3.5 * ease(u), 0, 13 - 9.5 * ease(u)),
      roll: (-5 - 33 * ease(u)) * DEG,
      fov: 47,
    },
  };
};
