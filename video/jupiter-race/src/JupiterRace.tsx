import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Html5Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Scene3D } from "./Scene3D";
import { CUTS } from "./shots";
import { Titles } from "./Titles";

// Vertical light-streak warp around each cut (the picture is smeared along Y, like the original edit)
const warpAt = (frame: number) => {
  let k = 0;
  for (const c of CUTS) {
    const d = frame - c;
    if (d >= -8 && d < 0) k = Math.max(k, (d + 9) / 9);
    if (d >= 0 && d <= 8) k = Math.max(k, 1 - (d + 1) / 9);
  }
  return k;
};

export const JupiterRace: React.FC = () => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  const k = warpAt(frame);
  const stretch = 1 + 90 * Math.pow(k, 3);
  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const titleFade = 1 - Math.min(1, k * 2.5);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: fadeIn, transform: `scaleY(${stretch})`, filter: k > 0 ? `brightness(${1 + 0.9 * k * k})` : undefined }}>
        <ThreeCanvas width={width} height={height} gl={{ antialias: true, preserveDrawingBuffer: true }} dpr={1} camera={{ fov: 40, near: 0.2, far: 40000 }}>
          <Scene3D />
        </ThreeCanvas>
      </AbsoluteFill>
      {/* vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 62% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)" }} />
      <AbsoluteFill style={{ opacity: titleFade }}>
        <Titles />
      </AbsoluteFill>
      <Html5Audio src={staticFile("audio.m4a")} />
    </AbsoluteFill>
  );
};
