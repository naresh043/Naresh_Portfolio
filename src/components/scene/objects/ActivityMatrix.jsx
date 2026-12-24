import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SCENE_COLORS, ZONE_Z } from "../sceneConstants";

const LEVEL_COLORS = [
  "#2f3542",
  "#6e280d",
  "#b33a0c",
  "#E8470A",
  "#ff8652",
];

/**
 * Single-draw-call InstancedMesh contribution relief bulkhead.
 * ONLY displays extruded activity bars when real GitHub GraphQL contribution data is available.
 * When unavailable/offline, renders a calm uniform matte standby architectural grid — zero fake data.
 */
export default function ActivityMatrix({ contributionsData, isMobile = false }) {
  const meshRef = useRef(null);
  const cols = 28;
  const rows = 7;
  const total = cols * rows;

  const { matrices, colors, hasRealData } = useMemo(() => {
    const dummy = new THREE.Object3D();
    const tmpColor = new THREE.Color();
    const matList = new Float32Array(total * 16);
    const colList = new Float32Array(total * 3);

    const weeks =
      contributionsData?.available === true &&
      Array.isArray(contributionsData?.weeks)
        ? contributionsData.weeks.slice(-cols)
        : [];
    const real = weeks.length > 0;

    const spacing = 0.27;
    const width = (cols - 1) * spacing;
    const height = (rows - 1) * spacing;

    for (let c = 0; c < cols; c += 1) {
      const week = weeks[c];
      for (let r = 0; r < rows; r += 1) {
        const idx = c * rows + r;
        const day = week?.days?.find((d) => d.weekday === r);
        const level = real && day ? Math.min(4, Math.max(0, day.level || 0)) : 0;
        const depth = real ? 0.08 + level * 0.14 : 0.07;

        dummy.position.set(
          c * spacing - width * 0.5,
          height * 0.5 - r * spacing + 1.85,
          depth * 0.5
        );
        dummy.scale.set(1, 1, depth);
        dummy.updateMatrix();
        dummy.matrix.toArray(matList, idx * 16);

        tmpColor.set(LEVEL_COLORS[level]);
        colList[idx * 3] = tmpColor.r;
        colList[idx * 3 + 1] = tmpColor.g;
        colList[idx * 3 + 2] = tmpColor.b;
      }
    }

    return { matrices: matList, colors: colList, hasRealData: real };
  }, [contributionsData, total]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const c = new THREE.Color();

    for (let i = 0; i < total; i += 1) {
      m.fromArray(matrices, i * 16);
      mesh.setMatrixAt(i, m);
      c.setRGB(colors[i * 3], colors[i * 3 + 1], colors[i * 3 + 2]);
      mesh.setColorAt(i, c);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [matrices, colors, total]);

  const groupRef = useRef(null);
  const scanRef = useRef(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y =
        (isMobile ? 0 : -0.14) + Math.sin(t * 0.3) * 0.04;
    }
    if (scanRef.current) {
      scanRef.current.position.x = Math.sin(t * 0.65) * 3.55;
    }
  });

  return (
    <group
      ref={groupRef}
      position={[isMobile ? 0 : 1.05, 0, ZONE_Z.activity]}
      scale={isMobile ? 0.66 : 0.96}
    >
      {/* Steel Bulkhead Backplate */}
      <mesh position={[0, 1.85, -0.08]}>
        <boxGeometry args={[8.1, 2.55, 0.16]} />
        <meshStandardMaterial color="#1f232c" roughness={0.5} metalness={0.82} />
      </mesh>
      <mesh position={[0, 3.16, 0]}>
        <boxGeometry args={[8.2, 0.055, 0.24]} />
        <meshStandardMaterial
          color={hasRealData ? SCENE_COLORS.vermilion : "#5b6375"}
          emissive={SCENE_COLORS.vermilion}
          emissiveIntensity={hasRealData ? 1.4 : 0.55}
        />
      </mesh>
      <mesh position={[0, 0.54, 0]}>
        <boxGeometry args={[8.2, 0.045, 0.24]} />
        <meshStandardMaterial color="#3c4252" roughness={0.34} metalness={0.9} />
      </mesh>

      {/* Subtle architectural telemetry scan bar across standby/live relief */}
      <mesh ref={scanRef} position={[0, 1.85, 0.14]}>
        <boxGeometry args={[0.045, 2.28, 0.04]} />
        <meshStandardMaterial
          color={SCENE_COLORS.vermilion}
          emissive={SCENE_COLORS.vermilion}
          emissiveIntensity={1.6}
          toneMapped={false}
          transparent
          opacity={0.78}
        />
      </mesh>

      {/* Single-draw-call Contribution Matrix */}
      <instancedMesh ref={meshRef} args={[undefined, undefined, total]}>
        <boxGeometry args={[0.21, 0.21, 1]} />
        <meshStandardMaterial roughness={0.32} metalness={0.55} />
      </instancedMesh>
    </group>
  );
}
