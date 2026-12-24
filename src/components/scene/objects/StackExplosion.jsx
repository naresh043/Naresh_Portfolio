import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { SCENE_COLORS, ZONE_Z } from "../sceneConstants";
import { scrollStore } from "../ScrollStore";
import { useBrushedPlateTexture } from "../useBrushedPlateTexture";

const TIERS = [
  {
    id: "frontend",
    label: "CLIENT PRESENTATION",
    color: SCENE_COLORS.vermilion,
    baseY: 3.7,
    modules: [
      { pos: [-1.15, 0.14, 0.55], size: [1.15, 0.14, 0.72] },
      { pos: [0.25, 0.14, 0.55], size: [1.25, 0.14, 0.72] },
      { pos: [1.35, 0.14, -0.4], size: [0.65, 0.12, 0.9] },
      { pos: [-0.7, 0.14, -0.55], size: [1.85, 0.1, 0.62] },
    ],
  },
  {
    id: "state",
    label: "STATE & CACHE",
    color: SCENE_COLORS.stateBlue,
    baseY: 2.65,
    modules: [
      { pos: [-0.9, 0.14, 0], size: [1.3, 0.15, 1.35] },
      { pos: [0.85, 0.14, 0.2], size: [1.25, 0.15, 1.05] },
    ],
  },
  {
    id: "security",
    label: "JWT & RBAC API",
    color: SCENE_COLORS.indigo,
    baseY: 1.6,
    modules: [
      { pos: [0, 0.16, 0], size: [1.1, 0.2, 1.1] },
      { pos: [-1.25, 0.12, -0.45], size: [0.8, 0.12, 0.8] },
      { pos: [1.25, 0.12, 0.45], size: [0.8, 0.12, 0.8] },
    ],
  },
  {
    id: "persistence",
    label: "MONGODB & TOOLS",
    color: SCENE_COLORS.emerald,
    baseY: 0.55,
    modules: [
      { pos: [-1.05, 0.18, -0.15], size: [0.92, 0.22, 0.92] },
      { pos: [0.15, 0.14, 0.25], size: [0.85, 0.16, 1.1] },
      { pos: [1.2, 0.14, -0.2], size: [0.82, 0.14, 1.25] },
    ],
  },
];

const PULSE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PULSE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uSpeed;
  varying vec2 vUv;
  void main() {
    float wave = fract(vUv.x * 2.0 - uTime * uSpeed);
    float beam = smoothstep(0.0, 0.14, wave) * smoothstep(0.36, 0.14, wave);
    vec3 col = uColor * (0.28 + beam * 1.9);
    float alpha = 0.22 + beam * 0.78;
    gl_FragColor = vec4(col, alpha);
  }
`;

function DataConduit({ start, end, color, speed = 0.65 }) {
  const matRef = useRef(null);

  const geometry = useMemo(() => {
    const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
    mid.x += start.x > 0 ? 0.18 : -0.18;
    const curve = new THREE.CatmullRomCurve3([start, mid, end]);
    return new THREE.TubeGeometry(curve, 24, 0.024, 8, false);
  }, [start, end]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uSpeed: { value: speed },
    }),
    [color, speed]
  );

  useEffect(() => {
    const mat = matRef.current;
    return () => {
      geometry.dispose();
      mat?.dispose?.();
    };
  }, [geometry]);

  useFrame((_, rawDelta) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value += Math.min(rawDelta, 0.05);
    }
  });

  return (
    <mesh geometry={geometry}>
      <shaderMaterial
        ref={matRef}
        vertexShader={PULSE_VERTEX}
        fragmentShader={PULSE_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

/**
 * Signature Centerpiece: 3D Exploded MERN Software Architecture Chassis.
 * Driven by scroll progress and Home's 3-stage stack selector (0: Frontend, 1: Backend, 2: Tools/DB).
 */
export default function StackExplosion({ isMobile = false }) {
  const rootRef = useRef(null);
  const tierRefs = useRef([]);
  const emissiveRefs = useRef([]);
  const plateTex = useBrushedPlateTexture();

  const conduits = useMemo(
    () => [
      {
        start: new THREE.Vector3(-1.35, 3.85, 0.72),
        end: new THREE.Vector3(-1.35, 0.65, 0.72),
        color: SCENE_COLORS.vermilion,
        speed: 0.7,
      },
      {
        start: new THREE.Vector3(1.35, 0.65, -0.72),
        end: new THREE.Vector3(1.35, 3.85, -0.72),
        color: SCENE_COLORS.emerald,
        speed: 0.55,
      },
      {
        start: new THREE.Vector3(0.15, 2.75, 0.9),
        end: new THREE.Vector3(0.15, 1.55, 0.9),
        color: SCENE_COLORS.stateBlue,
        speed: 0.9,
      },
      {
        start: new THREE.Vector3(-0.35, 1.65, -0.9),
        end: new THREE.Vector3(-0.35, 0.55, -0.9),
        color: SCENE_COLORS.indigo,
        speed: 0.8,
      },
    ],
    []
  );

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const activeStage = scrollStore.focusedStackStage || 0;

    if (rootRef.current) {
      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        -0.36 + scrollStore.pointerX * 0.14 + Math.sin(t * 0.22) * 0.06,
        2.5,
        delta
      );
    }

    // Exact 1-to-1 highlight mapping with all 4 UI architecture tiers (0..3)
    const highlightCheck = (idx) => idx === activeStage;

    TIERS.forEach((tier, idx) => {
      const grp = tierRefs.current[idx];
      const mat = emissiveRefs.current[idx];
      const active = highlightCheck(idx);

      const spreadBoost = 0.24 + activeStage * 0.08;
      const offsetY = (3 - idx) * spreadBoost + (active ? 0.16 : 0);
      const breathe = Math.sin(t * 0.7 + idx * 0.9) * 0.032;

      if (grp) {
        grp.position.y = THREE.MathUtils.damp(
          grp.position.y,
          tier.baseY + offsetY * 0.42 + breathe,
          3.8,
          delta
        );
      }

      if (mat) {
        mat.emissiveIntensity = THREE.MathUtils.damp(
          mat.emissiveIntensity,
          active ? 2.15 : 0.45,
          4.5,
          delta
        );
      }
    });
  });

  const anchorX = isMobile ? 0 : 1.05;
  const scale = isMobile ? 0.72 : 1.0;

  return (
    <group
      ref={rootRef}
      position={[anchorX, 0, ZONE_Z.architecture]}
      scale={scale}
    >
      {/* Heavy Machinery Base Slab */}
      <RoundedBox args={[5.0, 0.24, 3.4]} radius={0.04} smoothness={2} position={[0, 0.12, 0]}>
        <meshStandardMaterial color="#1d212a" roughness={0.78} metalness={0.3} />
      </RoundedBox>

      {/* 4 Brushed Steel Vertical Alignment Rods */}
      {[
        [-1.92, -1.16],
        [1.92, -1.16],
        [-1.92, 1.16],
        [1.92, 1.16],
      ].map(([rx, rz], i) => (
        <mesh key={i} position={[rx, 2.45, rz]}>
          <cylinderGeometry args={[0.048, 0.048, 4.9, 12]} />
          <meshStandardMaterial color="#676f82" roughness={0.22} metalness={0.95} />
        </mesh>
      ))}

      {/* Exploded 4-Tier Plates */}
      {TIERS.map((tier, idx) => (
        <group
          key={tier.id}
          ref={(el) => {
            tierRefs.current[idx] = el;
          }}
          position={[0, tier.baseY, 0]}
        >
          {/* Main Machined Plate with Procedural Etched Drafting Surface */}
          <RoundedBox args={[4.15, 0.16, 2.65]} radius={0.04} smoothness={2}>
            <meshStandardMaterial
              map={plateTex}
              color="#c8d0df"
              roughness={0.34}
              metalness={0.62}
              transparent
              opacity={0.96}
            />
          </RoundedBox>

          {/* Luminous Perimeter Accent Trim */}
          <mesh position={[0, 0, 1.335]}>
            <boxGeometry args={[3.9, 0.045, 0.03]} />
            <meshStandardMaterial
              ref={(el) => {
                emissiveRefs.current[idx] = el;
              }}
              color={tier.color}
              emissive={tier.color}
              emissiveIntensity={idx === 0 ? 2.0 : 0.45}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 0, -1.335]}>
            <boxGeometry args={[3.9, 0.045, 0.03]} />
            <meshStandardMaterial
              color={tier.color}
              emissive={tier.color}
              emissiveIntensity={0.4}
            />
          </mesh>

          {/* Micro-Extruded Functional Circuit Blocks */}
          {tier.modules.map((mod, mIdx) => (
            <RoundedBox
              key={mIdx}
              args={mod.size}
              radius={0.02}
              smoothness={1}
              position={mod.pos}
            >
              <meshStandardMaterial
                color="#1f222a"
                roughness={0.28}
                metalness={0.88}
              />
            </RoundedBox>
          ))}
        </group>
      ))}

      {/* Animated Vertical Request / Response GLSL Data Conduits */}
      {conduits.map((c, idx) => (
        <DataConduit
          key={idx}
          start={c.start}
          end={c.end}
          color={c.color}
          speed={c.speed}
        />
      ))}
    </group>
  );
}
