import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { CATEGORY_COLORS, SCENE_COLORS, ZONE_Z } from "../sceneConstants";
import { scrollStore } from "../ScrollStore";

/**
 * Structured concentric architectural lattice representing the real portfolio skills.
 * Organized by category color with steel radial struts — never random floating cubes.
 */
export default function TechEcosystem({ skills = [], isMobile = false }) {
  const ringRef = useRef(null);
  const nodeMatRefs = useRef([]);

  const nodeGeometries = useMemo(() => {
    const outerRing = new THREE.TorusGeometry(3.15, 0.026, 12, 96);
    const innerRing = new THREE.TorusGeometry(1.95, 0.024, 12, 80);
    return { outerRing, innerRing };
  }, []);

  useEffect(() => {
    return () => {
      nodeGeometries.outerRing.dispose();
      nodeGeometries.innerRing.dispose();
    };
  }, [nodeGeometries]);

  const placedSkills = useMemo(() => {
    const list = skills.length > 0 ? skills : [];
    const innerCount = Math.min(6, list.length);

    return list.map((skill, idx) => {
      const isInner = idx < innerCount;
      const ringTotal = isInner ? innerCount : Math.max(list.length - innerCount, 1);
      const localIdx = isInner ? idx : idx - innerCount;
      const radius = isInner ? 1.95 : 3.15;
      const angle = (localIdx / ringTotal) * Math.PI * 2;
      const y = isInner ? 2.15 : 1.38;

      return {
        key: skill._id || skill.name,
        category: skill.category || "Tools",
        color: CATEGORY_COLORS[skill.category] || skill.color || SCENE_COLORS.bone,
        x: Math.cos(angle) * radius,
        y,
        z: Math.sin(angle) * radius,
        angle,
        radius,
      };
    });
  }, [skills]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (ringRef.current) {
      ringRef.current.rotation.y += delta * 0.08;
    }

    const activeCat = scrollStore.focusedSkillCategory || "All";
    placedSkills.forEach((node, idx) => {
      const mat = nodeMatRefs.current[idx];
      if (!mat) return;
      const match = activeCat === "All" || activeCat === node.category;
      const targetEmissive = match ? (activeCat === "All" ? 0.72 : 2.1) : 0.08;
      mat.emissiveIntensity = THREE.MathUtils.damp(
        mat.emissiveIntensity,
        targetEmissive,
        5,
        delta
      );
      mat.opacity = THREE.MathUtils.damp(mat.opacity, match ? 1 : 0.35, 5, delta);
    });
    void state;
  });

  const anchorX = isMobile ? 0 : -0.75;
  const scale = isMobile ? 0.72 : 1.0;

  return (
    <group position={[anchorX, 0, ZONE_Z.skills]} scale={scale}>
      {/* Circular Concrete Base */}
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[3.9, 4.1, 0.2, 48]} />
        <meshStandardMaterial color="#232732" roughness={0.76} metalness={0.32} />
      </mesh>
      {/* Subtle luminous perimeter floor ring */}
      <mesh position={[0, 0.21, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.92, 0.018, 12, 96]} />
        <meshStandardMaterial
          color={SCENE_COLORS.vermilion}
          emissive={SCENE_COLORS.vermilion}
          emissiveIntensity={0.85}
        />
      </mesh>

      {/* Central Vertical Core Spine */}
      <mesh position={[0, 1.6, 0]}>
        <cylinderGeometry args={[0.18, 0.28, 3.0, 16]} />
        <meshStandardMaterial color="#4e5566" roughness={0.26} metalness={0.92} />
      </mesh>
      <mesh position={[0, 3.15, 0]}>
        <octahedronGeometry args={[0.26, 0]} />
        <meshStandardMaterial
          color={SCENE_COLORS.vermilion}
          emissive={SCENE_COLORS.vermilion}
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>

      <group ref={ringRef}>
        {/* Horizontal Structural Datum Rings */}
        <mesh
          geometry={nodeGeometries.innerRing}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, 2.15, 0]}
        >
          <meshStandardMaterial color="#3c404d" roughness={0.3} metalness={0.9} />
        </mesh>
        <mesh
          geometry={nodeGeometries.outerRing}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, 1.38, 0]}
        >
          <meshStandardMaterial color="#30343e" roughness={0.35} metalness={0.85} />
        </mesh>

        {/* Machined Skill Nodes + Radial Struts */}
        {placedSkills.map((node, idx) => (
          <group key={node.key}>
            {/* Radial Connector Strut */}
            <mesh
              position={[node.x * 0.5, node.y, node.z * 0.5]}
              rotation={[0, -node.angle, 0]}
            >
              <boxGeometry args={[node.radius, 0.02, 0.02]} />
              <meshStandardMaterial
                color="#2c303a"
                roughness={0.45}
                metalness={0.85}
              />
            </mesh>

            {/* Skill Beacon Node */}
            <group position={[node.x, node.y, node.z]}>
              <RoundedBox args={[0.42, 0.28, 0.42]} radius={0.04} smoothness={1}>
                <meshStandardMaterial
                  ref={(el) => {
                    nodeMatRefs.current[idx] = el;
                  }}
                  color={node.color}
                  emissive={node.color}
                  emissiveIntensity={0.72}
                  roughness={0.28}
                  metalness={0.62}
                  transparent
                  opacity={1}
                />
              </RoundedBox>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}
