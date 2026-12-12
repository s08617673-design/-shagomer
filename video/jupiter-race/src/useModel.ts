import { useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { staticFile, useDelayRender } from "remotion";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const cache = new Map<string, Promise<GLTF>>();

// Loads a GLB, holds the render until it is in the scene, then re-draws the frame.
export const useModel = (file: string): GLTF | null => {
  const [gltf, setGltf] = useState<GLTF | null>(null);
  const { delayRender, continueRender } = useDelayRender();
  const advance = useThree((s) => s.advance);
  const handle = useRef<number | null>(null);

  useEffect(() => {
    handle.current = delayRender("Loading " + file, { timeoutInMilliseconds: 240000 });
    let p = cache.get(file);
    if (!p) {
      p = new GLTFLoader().loadAsync(staticFile(file));
      cache.set(file, p);
    }
    p.then((g) => setGltf(g)).catch((e) => console.error("MODEL LOAD FAILED " + file + " " + e));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file]);

  useEffect(() => {
    if (gltf && handle.current !== null) {
      advance(performance.now());
      continueRender(handle.current);
      handle.current = null;
    }
  }, [gltf, advance, continueRender]);

  return gltf;
};
