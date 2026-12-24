import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { SCENE_COLORS, ZONE_Z } from "../sceneConstants";

/**
 * Architectural milestone columns driven by real experience[] + education[] records.
 */
export default function JourneyMonoliths({
  experience = [],
  education = [],
  isMobile = false,
}) {
  const pulseRef = useRef(null);

  const milestones = useMemo(() => {
    const expItems = experience.map((e, i) => ({
      key: `exp-${e._id || e.id || i}`,
      height: 3.85,
      color: SCENE_COLORS.vermilion,
    }));
    const eduItems = education.map((ed, i) => ({
      key: `edu-${ed._id || ed.id || i}`,
      height: Math.max(1.5, 3.05 - i * 0.65),
      color: i === 0 ? SCENE_COLORS.indigo : SCENE_COLORS.bone,
    }));
    return [...expItems, ...eduItems].slice(0, 6);
  }, [experience, education]);

  useFrame((state) => {
    if (pulseRef.current) {
      pulseRef.current.emissiveIntensity =
        1.15 + Math.sin(state.clock.elapsedTime * 1.4) * 0.35;
    }
  });

  const total = Math.max(milestones.length, 1);
  const spacing = 1.6;
  const startX = -((total - 1) * spacing) / 2;
  const anchorX = isMobile ? 0 : 1.1;

  return (
    <group position={[anchorX, 0, ZONE_Z.journey]} scale={isMobile ? 0.72 : 1.0}>
      {/* Horizontal Timeline Datum Beam */}
      <mesh position={[0, 0.14, 0]}>
        <boxGeometry args={[total * spacing + 2.2, 0.28, 1.3]} />
        <meshStandardMaterial color="#222630" roughness={0.76} metalness={0.32} />
      </mesh>
      <mesh position={[0, 0.29, 0.62]}>
        <boxGeometry args={[total * spacing + 1.4, 0.035, 0.035]} />
        <meshStandardMaterial
          color={SCENE_COLORS.vermilion}
          emissive={SCENE_COLORS.vermilion}
          emissiveIntensity={1.4}
        />
      </mesh>

      {milestones.map((m, idx) => {
        const x = startX + idx * spacing;
        return (
          <group key={m.key} position={[x, 0.28, 0]}>
            <RoundedBox
              args={[0.78, m.height, 0.78]}
              radius={0.04}
              smoothness={2}
              position={[0, m.height * 0.5, 0]}
            >
              <meshStandardMaterial
                color="#2e3442"
                roughness={0.36}
                metalness={0.82}
              />
            </RoundedBox>

            {/* Vertical beacon strip */}
            <mesh position={[0, m.height * 0.5, 0.405]}>
              <boxGeometry args={[0.055, m.height * 0.82, 0.03]} />
              <meshStandardMaterial
                ref={idx === 0 ? pulseRef : undefined}
                color={m.color}
                emissive={m.color}
                emissiveIntensity={idx === 0 ? 1.55 : 0.9}
                toneMapped={false}
              />
            </mesh>

            {/* Machined horizontal side ribs for architectural depth */}
            {[0.25, 0.55, 0.85].map((pct) => (
              <mesh key={pct} position={[0, m.height * pct, 0]}>
                <boxGeometry args={[0.83, 0.03, 0.83]} />
                <meshStandardMaterial
                  color="#4b5364"
                  roughness={0.28}
                  metalness={0.9}
                />
              </mesh>
            ))}

            {/* Crown cap */}
            <mesh position={[0, m.height + 0.045, 0]}>
              <boxGeometry args={[0.88, 0.08, 0.88]} />
              <meshStandardMaterial
                color="#5a6275"
                roughness={0.24}
                metalness={0.94}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
