import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { SCENE_COLORS } from "./sceneConstants";
import { useBrushedPlateTexture } from "./useBrushedPlateTexture";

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
  varying vec2 vUv;
  void main() {
    float wave = fract(vUv.x * 2.0 - uTime * 0.75);
    float pulse = smoothstep(0.0, 0.16, wave) * smoothstep(0.4, 0.16, wave);
    gl_FragColor = vec4(uColor * (0.35 + pulse * 1.75), 0.25 + pulse * 0.75);
  }
`;

function LayerPlate({ layer, index, activeIndex, total, onSelect, plateTex }) {
  const matRef = useRef(null);
  const groupRef = useRef(null);
  const isActive = activeIndex === index;
  const accent = layer.accent || SCENE_COLORS.vermilion;
  const y = (total - 1 - index) * 1.15 - ((total - 1) * 1.15) / 2;

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (groupRef.current) {
      const targetScale = isActive ? 1.04 : 1.0;
      groupRef.current.scale.setScalar(
        THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 5, delta)
      );
      groupRef.current.position.x = THREE.MathUtils.damp(
        groupRef.current.position.x,
        isActive ? 0.28 : 0,
        5,
        delta
      );
    }
    if (matRef.current) {
      matRef.current.emissiveIntensity = THREE.MathUtils.damp(
        matRef.current.emissiveIntensity,
        isActive ? 2.1 : 0.45,
        5,
        delta
      );
    }
  });

  return (
    <group
      ref={groupRef}
      position={[0, y, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.(index);
      }}
    >
      <RoundedBox args={[4.4, 0.2, 2.5]} radius={0.04} smoothness={2}>
        <meshStandardMaterial
          map={plateTex}
          color={isActive ? "#edf1f7" : "#a8b2c4"}
          roughness={0.32}
          metalness={0.58}
        />
      </RoundedBox>
      <mesh position={[0, 0, 1.26]}>
        <boxGeometry args={[4.1, 0.05, 0.04]} />
        <meshStandardMaterial
          ref={matRef}
          color={accent}
          emissive={accent}
          emissiveIntensity={0.6}
          toneMapped={false}
        />
      </mesh>
      {[-1.3, 0, 1.3].map((bx, bIdx) => (
        <RoundedBox
          key={bIdx}
          args={[0.92, 0.14, 1.15]}
          radius={0.02}
          smoothness={1}
          position={[bx, 0.16, 0]}
        >
          <meshStandardMaterial
            color="#404758"
            roughness={0.28}
            metalness={0.86}
          />
        </RoundedBox>
      ))}
    </group>
  );
}

function VerticalConduits({ layers }) {
  const matRef = useRef(null);
  const total = Math.max(layers.length, 2);
  const span = (total - 1) * 1.15;

  const geom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.85, span * 0.5, 0.9),
      new THREE.Vector3(-1.95, 0, 1.05),
      new THREE.Vector3(-1.85, -span * 0.5, 0.9),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.032, 8, false);
  }, [span]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(SCENE_COLORS.vermilion) },
    }),
    []
  );

  useEffect(() => {
    const mat = matRef.current;
    return () => {
      geom.dispose();
      mat?.dispose?.();
    };
  }, [geom]);

  useFrame((_, rawDelta) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value += Math.min(rawDelta, 0.05);
    }
  });

  return (
    <mesh geometry={geom}>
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
 * Interactive standalone 3D Architecture inspector embedded on /skills & /architecture.
 * Mounts only on that route — never concurrently with Home's persistent canvas.
 */
export default function ArchitectureScene({
  architectureFlow = [],
  activeLayerIndex = 0,
  onSelectLayer,
  capabilities,
}) {
  const [contextLost, setContextLost] = useState(false);
  const plateTex = useBrushedPlateTexture();

  if (contextLost || !capabilities?.webgl) {
    return null;
  }

  return (
    <div
      aria-label="Interactive 3D MERN architecture stack preview"
      className="relative h-[340px] w-full overflow-hidden border border-white/10 bg-[#0d0e11] sm:h-[420px]"
    >
      <Canvas
        dpr={Math.min(capabilities.maxDpr || 1.5, 1.75)}
        camera={{ fov: 36, position: [6.4, 3.3, 8.6] }}
        gl={{
          antialias: capabilities.tier !== "low",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            setContextLost(true);
          });
        }}
      >
        <color attach="background" args={["#0b0c0f"]} />
        <ambientLight intensity={0.7} />
        <directionalLight position={[8, 12, 8]} intensity={2.2} color="#f8f2e7" />
        <directionalLight position={[-9, 6, -6]} intensity={1.3} color="#a4b4ff" />

        <Environment resolution={128} frames={1}>
          <Lightformer
            form="rect"
            intensity={3.5}
            color="#f8f2e7"
            scale={[18, 3, 1]}
            position={[0, 8, 2]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={3.2}
            color={SCENE_COLORS.vermilion}
            scale={[1.8, 9, 1]}
            position={[8, 2, 2]}
            rotation={[0, -Math.PI / 2, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#c7d0ff"
            scale={[12, 4, 1]}
            position={[-6, 3, 8]}
            rotation={[0, Math.PI, 0]}
          />
        </Environment>

        <group rotation={[0, -0.25, 0]} position={[0, 0.05, 0]}>
          {architectureFlow.map((layer, idx) => (
            <LayerPlate
              key={layer.step || idx}
              layer={layer}
              index={idx}
              total={architectureFlow.length}
              activeIndex={activeLayerIndex}
              onSelect={onSelectLayer}
              plateTex={plateTex}
            />
          ))}
          <VerticalConduits layers={architectureFlow} />
        </group>

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.55}
          minPolarAngle={Math.PI * 0.25}
          maxPolarAngle={Math.PI * 0.62}
        />
      </Canvas>

      <div className="pointer-events-none absolute top-3 left-3 font-mono-code text-[10px] tracking-[0.2em] text-[#EAE4D5]/70 uppercase">
        DRAG TO ORBIT • CLICK PLATE TO INSPECT
      </div>
    </div>
  );
}
