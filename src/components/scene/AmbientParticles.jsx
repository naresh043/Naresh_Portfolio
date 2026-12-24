import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const VERTEX_SHADER = /* glsl */ `
  attribute float aScale;
  attribute float aSeed;
  uniform float uTime;
  varying float vAlpha;
  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.35 + aSeed * 12.0) * 0.18;
    pos.x += cos(uTime * 0.25 + aSeed * 9.0) * 0.12;
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aScale * (110.0 / max(-mvPos.z, 1.5));
    vAlpha = 0.28 + 0.22 * sin(uTime * 0.6 + aSeed * 20.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(uColor, soft * vAlpha);
  }
`;

function seededRandom(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export default function AmbientParticles({ count = 180 }) {
  const geomRef = useRef(null);
  const matRef = useRef(null);

  const { positions, scales, seeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const sc = new Float32Array(count);
    const sd = new Float32Array(count);

    for (let i = 0; i < count; i += 1) {
      const r1 = seededRandom(i + 1);
      const r2 = seededRandom(i + 101);
      const r3 = seededRandom(i + 201);
      const r4 = seededRandom(i + 301);

      pos[i * 3] = (r1 - 0.5) * 18;
      pos[i * 3 + 1] = 0.4 + r2 * 6.8;
      pos[i * 3 + 2] = 6 - r3 * 116;

      sc[i] = 0.45 + r4 * 1.15;
      sd[i] = r1;
    }

    return { positions: pos, scales: sc, seeds: sd };
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color("#EAE4D5") },
    }),
    []
  );

  useEffect(() => {
    const geom = geomRef.current;
    const mat = matRef.current;
    return () => {
      geom?.dispose?.();
      mat?.dispose?.();
    };
  }, []);

  useFrame((_, delta) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value += Math.min(delta, 0.05);
    }
  });

  if (count <= 0) return null;

  return (
    <points frustumCulled={false}>
      <bufferGeometry ref={geomRef}>
        <bufferAttribute
          attach="attributes-position"
          array={positions}
          count={count}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aScale"
          array={scales}
          count={count}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aSeed"
          array={seeds}
          count={count}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={matRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
