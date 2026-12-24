import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SCENE_COLORS, ZONE_Z } from "../sceneConstants";

/**
 * Calm monumental architectural horizon portal closing the scroll journey.
 */
export default function ContactHorizon() {
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const glowRef = useRef(null);

  const geoms = useMemo(() => {
    const outer = new THREE.TorusGeometry(4.1, 0.12, 20, 112);
    const inner = new THREE.TorusGeometry(3.25, 0.032, 16, 96);
    const arc = new THREE.TorusGeometry(3.65, 0.018, 12, 64, Math.PI * 1.15);
    return { outer, inner, arc };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geoms).forEach((g) => g.dispose());
    };
  }, [geoms]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    if (outerRef.current) outerRef.current.rotation.z += delta * 0.035;
    if (innerRef.current) innerRef.current.rotation.z -= delta * 0.07;
    if (glowRef.current) {
      glowRef.current.emissiveIntensity = 1.2 + Math.sin(t * 0.9) * 0.3;
    }
  });

  return (
    <group position={[0, 0, ZONE_Z.contact]}>
      {/* Dark reflective horizon threshold slab */}
      <mesh position={[0, 0.05, 1.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[18, 10]} />
        <meshStandardMaterial color="#0e0f12" roughness={0.22} metalness={0.85} />
      </mesh>

      {/* Main Monumental Aperture */}
      <group position={[0, 2.35, -0.5]}>
        <mesh ref={outerRef} geometry={geoms.outer}>
          <meshStandardMaterial color="#1b1d23" roughness={0.32} metalness={0.9} />
        </mesh>

        <mesh ref={innerRef} geometry={geoms.arc} rotation={[0, 0, Math.PI * 0.25]}>
          <meshStandardMaterial
            color={SCENE_COLORS.bone}
            roughness={0.26}
            metalness={0.92}
            transparent
            opacity={0.5}
          />
        </mesh>

        <mesh geometry={geoms.inner}>
          <meshStandardMaterial
            ref={glowRef}
            color={SCENE_COLORS.vermilion}
            emissive={SCENE_COLORS.vermilion}
            emissiveIntensity={1.25}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
