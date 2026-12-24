import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  CAMERA_STOPS_DESKTOP,
  CAMERA_STOPS_MOBILE,
  STOP_IDS,
} from "./sceneConstants";
import { computeContinuousStop, scrollStore } from "./ScrollStore";

const tmpPos = new THREE.Vector3();
const tmpTarget = new THREE.Vector3();
const currentLookAt = new THREE.Vector3(-1.1, 1.45, 0);

export default function CameraRig({ isMobile = false, showDebug = false }) {
  const { gl } = useThree();
  const initializedRef = useRef(false);
  const fpsTimerRef = useRef(0);
  const frameCountRef = useRef(0);

  useFrame((state, rawDelta) => {
    const cam = state.camera;
    const delta = Math.min(rawDelta, 0.05);
    const stops = isMobile ? CAMERA_STOPS_MOBILE : CAMERA_STOPS_DESKTOP;
    const stopFloat = computeContinuousStop(STOP_IDS);
    scrollStore.activeStop = Math.round(stopFloat);

    const lowIdx = Math.floor(stopFloat);
    const highIdx = Math.min(stops.length - 1, lowIdx + 1);
    const localT = stopFloat - lowIdx;

    const a = stops[lowIdx] || stops[0];
    const b = stops[highIdx] || stops[stops.length - 1];

    tmpPos.set(
      THREE.MathUtils.lerp(a.pos[0], b.pos[0], localT),
      THREE.MathUtils.lerp(a.pos[1], b.pos[1], localT),
      THREE.MathUtils.lerp(a.pos[2], b.pos[2], localT)
    );
    tmpTarget.set(
      THREE.MathUtils.lerp(a.target[0], b.target[0], localT),
      THREE.MathUtils.lerp(a.target[1], b.target[1], localT),
      THREE.MathUtils.lerp(a.target[2], b.target[2], localT)
    );

    // Subtle project exhibition camera nudge when hovering/focusing a featured project row
    if (
      stopFloat > 0.55 &&
      stopFloat < 1.55 &&
      scrollStore.focusedProjectIndex >= 0
    ) {
      const idx = scrollStore.focusedProjectIndex;
      const offset = (idx - 1) * 1.15;
      tmpPos.x += offset * 0.5;
      tmpTarget.x += offset * 0.72;
      tmpPos.z -= 0.75;
    }

    // Subtle orbit around Engineering Core based on active stack stage tab (0..3)
    if (stopFloat > 1.55 && stopFloat < 2.45) {
      const stage = scrollStore.focusedStackStage || 0;
      const angleShift = (stage - 1.5) * 0.55;
      tmpPos.x += angleShift;
      tmpPos.y += (stage - 1.5) * 0.22;
    }

    // Gentle pointer parallax (muted on mobile)
    const pFactor = isMobile ? 0.0 : 1.0;
    tmpPos.x += scrollStore.pointerX * 0.42 * pFactor;
    tmpPos.y += scrollStore.pointerY * 0.24 * pFactor;
    tmpTarget.x += scrollStore.pointerX * 0.14 * pFactor;
    tmpTarget.y += scrollStore.pointerY * 0.08 * pFactor;

    if (!initializedRef.current) {
      cam.position.copy(tmpPos);
      currentLookAt.copy(tmpTarget);
      cam.lookAt(currentLookAt);
      initializedRef.current = true;
    } else {
      const smooth = 4.6;
      cam.position.x = THREE.MathUtils.damp(cam.position.x, tmpPos.x, smooth, delta);
      cam.position.y = THREE.MathUtils.damp(cam.position.y, tmpPos.y, smooth, delta);
      cam.position.z = THREE.MathUtils.damp(cam.position.z, tmpPos.z, smooth, delta);

      currentLookAt.x = THREE.MathUtils.damp(currentLookAt.x, tmpTarget.x, smooth, delta);
      currentLookAt.y = THREE.MathUtils.damp(currentLookAt.y, tmpTarget.y, smooth, delta);
      currentLookAt.z = THREE.MathUtils.damp(currentLookAt.z, tmpTarget.z, smooth, delta);

      cam.lookAt(currentLookAt);
    }

    // Update dev-only 3D diagnostics stats in mutable store (no React re-render)
    if (showDebug) {
      fpsTimerRef.current += rawDelta;
      frameCountRef.current += 1;
      if (fpsTimerRef.current >= 0.45) {
        const fps = Math.round(frameCountRef.current / fpsTimerRef.current);
        scrollStore.debugStats.fps = fps;
        scrollStore.debugStats.drawCalls = gl.info.render.calls;
        scrollStore.debugStats.triangles = gl.info.render.triangles;
        scrollStore.debugStats.geometries = gl.info.memory.geometries;
        scrollStore.debugStats.textures = gl.info.memory.textures;
        fpsTimerRef.current = 0;
        frameCountRef.current = 0;
      }
    }
  });

  return null;
}
