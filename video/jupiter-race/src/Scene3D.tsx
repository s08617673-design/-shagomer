import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect, useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { buildCar } from "./cars";
import { FPS, getShot } from "./shots";
import { useModel } from "./useModel";
import { createDebris, createJupiter, createMoons, createRing, createStars, SUN } from "./world";

export const Scene3D: React.FC = () => {
  const frame = useCurrentFrame();
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const m4Gltf = useModel("m4.glb");
  const slGltf = useModel("sl63.glb");

  const world = useMemo(() => {
    const group = new THREE.Group();
    const jupiter = createJupiter();
    const ring = createRing();
    const stars = createStars();
    const moons = createMoons();
    const debris = createDebris();
    group.add(stars, jupiter.group, ring.mesh, moons, debris);

    const sun = new THREE.DirectionalLight("#fff4e6", 2.5);
    sun.position.copy(SUN).multiplyScalar(1000);
    group.add(sun);
    group.add(new THREE.AmbientLight("#8a7a6a", 0.18));
    // Jupiter-shine: warm bounce from the planet (always from the ring centre)
    const shine = new THREE.PointLight("#ffc890", 0, 0, 0);
    group.add(shine);

    // sun disc, only visible to the reflection probe
    const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(190, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(70, 64, 56), toneMapped: false }));
    sunDisc.position.copy(SUN).multiplyScalar(8500);
    sunDisc.visible = false;
    group.add(sunDisc);
    return { group, jupiter, ring, stars, moons, debris, sun, sunDisc, shine };
  }, []);

  const cars = useMemo(() => {
    if (!m4Gltf || !slGltf) return null;
    const m4 = buildCar(m4Gltf.scene, {
      length: 4.79,
      paintNames: ["Material_692"],
      paint: { color: "#d9d9d6", metalness: 0.25, roughness: 0.32 },
      livery: true,
      head: [0.66, 0.66, 2.1],
      tail: [0.62, 0.88, -2.36],
      seed: 11,
    });
    const sl = buildCar(slGltf.scene, {
      length: 4.71,
      paintNames: ["SL63_paint"],
      paint: { color: "#0b0c0e", metalness: 0.75, roughness: 0.3 },
      head: [0.7, 0.63, 1.98],
      tail: [0.62, 0.8, -2.3],
      seed: 23,
    });
    world.group.add(m4.root, sl.root);
    return { m4, sl };
  }, [m4Gltf, slGltf, world]);

  const pmrem = useMemo(() => new THREE.PMREMGenerator(gl), [gl]);

  useLayoutEffect(() => {
    const shot = getShot(frame);
    const t = frame / FPS;

    // planet rotation (slow, deterministic)
    world.jupiter.planet.rotation.y = world.jupiter.mat.uniforms.uSpot.value - shot.spotAz + t * 0.01;
    gl.toneMappingExposure = 0.92;

    // camera
    camera.fov = shot.cam.fov;
    camera.near = shot.scale > 2 ? 5 : 0.2;
    camera.far = 40000;
    camera.position.copy(shot.cam.pos);
    camera.up.set(0, 1, 0);
    camera.lookAt(shot.cam.target);
    camera.rotateZ(shot.cam.roll);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);

    const ringU = world.ring.mat.uniforms;
    ringU.uBeamScale.value = shot.scale;
    if (cars) {
      const place = (rig: typeof cars.m4, st: { th: number; r: number }, beam: THREE.Vector4, shadow: THREE.Vector4, trail: THREE.Vector4) => {
        const c = Math.cos(st.th);
        const s = Math.sin(st.th);
        rig.root.position.set(st.r * c, 0, st.r * s);
        rig.root.scale.setScalar(shot.scale);
        rig.root.lookAt(st.r * c - s, 0, st.r * s + c);
        rig.update(t, shot.speed, frame);
        rig.dustMat.uniforms.uScale.value = shot.scale;
        rig.dustMat.uniforms.uLen.value = shot.dustLen;
        rig.dustMat.uniforms.uSize.value = shot.dustSize;
        rig.dustMat.uniforms.uPx.value = size.height / (2 * Math.tan((shot.cam.fov * Math.PI) / 360));
        beam.set(st.r * c, st.r * s, -s, c);
        shadow.set(st.r * c, st.r * s, -s, c);
        trail.set(st.r, st.th, 0.9 * shot.scale, shot.trail);
        rig.dust.visible = shot.dustSize > 0;
      };
      place(cars.m4, shot.m4, ringU.uBeamA.value, ringU.uShadowA.value, ringU.uTrailA.value);
      place(cars.sl, shot.sl, ringU.uBeamB.value, ringU.uShadowB.value, ringU.uTrailB.value);

      // reflection probe: render the real surroundings from between the cars
      const mid = cars.m4.root.position.clone().add(cars.sl.root.position).multiplyScalar(0.5);
      mid.y = 1.2 * shot.scale;
      const hidden: THREE.Object3D[] = [cars.m4.root, cars.sl.root];
      hidden.forEach((o) => (o.visible = false));
      world.sunDisc.visible = true;
      const prevEnv = scene.environment;
      scene.environment = null;
      const rt = pmrem.fromScene(scene, 0, 1, 30000, { size: 256, position: mid });
      scene.environment = rt.texture;
      scene.environmentIntensity = 1.15;
      world.sunDisc.visible = false;
      hidden.forEach((o) => (o.visible = true));
      if (prevEnv) prevEnv.dispose();
      const old = (scene.userData.envRT as THREE.WebGLRenderTarget | undefined) ?? null;
      if (old) old.dispose();
      scene.userData.envRT = rt;
    }
  }, [frame, world, cars, camera, scene, pmrem, size.height, gl]);

  return <primitive object={world.group} />;
};
