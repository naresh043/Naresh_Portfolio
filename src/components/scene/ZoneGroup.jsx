import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { STOP_IDS } from "./sceneConstants";
import { computeContinuousStop } from "./ScrollStore";

/**
 * Lightweight zero-re-render proximity culler.
 * Keeps ONLY the active chapter stop (and brief transition neighbor) visible
 * so adjacent sculptures never bleed through behind the focal composition
 * and GPU draw calls stay minimal across the entire corridor.
 */
export default function ZoneGroup({ stopIndex, radius = 0.92, children }) {
  const ref = useRef(null);

  useFrame(() => {
    const grp = ref.current;
    if (!grp) return;
    const activeFloat = computeContinuousStop(STOP_IDS);
    const dist = Math.abs(activeFloat - stopIndex);
    grp.visible = dist <= radius;
  });

  return <group ref={ref}>{children}</group>;
}
