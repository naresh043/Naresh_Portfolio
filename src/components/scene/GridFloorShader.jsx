import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uBaseColor;
  uniform vec3 uMinorColor;
  uniform vec3 uMajorColor;
  uniform vec3 uAccentColor;
  varying vec3 vWorldPos;

  float gridFactor(vec2 coord, float spacing, float width) {
    vec2 g = abs(fract(coord / spacing - 0.5) - 0.5) / fwidth(coord / spacing);
    float line = min(g.x, g.y);
    return 1.0 - smoothstep(0.0, width, line);
  }

  void main() {
    vec2 p = vWorldPos.xz;

    float minor = gridFactor(p, 1.5, 1.15);
    float major = gridFactor(p, 6.0, 1.35);

    // Subtle distance fade around corridor centerline + far horizon
    float distX = abs(p.x);
    float fadeX = 1.0 - smoothstep(8.0, 26.0, distX);
    float fadeZ = smoothstep(-126.0, -96.0, p.y) * (1.0 - smoothstep(10.0, 24.0, p.y));
    float mask = clamp(fadeX * fadeZ, 0.0, 1.0);

    // Traveling vermilion datum scan wave running forward down the corridor
    float wavePos = mod(uTime * 6.5, 130.0) - 115.0;
    float pulse = exp(-pow((p.y + wavePos) * 0.24, 2.0));

    // Faint crosshair nodes at major intersections
    vec2 majorCell = abs(fract(p / 6.0 - 0.5) - 0.5);
    float crossNode = (1.0 - smoothstep(0.0, 0.035, majorCell.x)) * (1.0 - smoothstep(0.0, 0.035, majorCell.y));

    vec3 col = uBaseColor;
    col = mix(col, uMinorColor, minor * 0.28 * mask);
    col = mix(col, uMajorColor, major * 0.42 * mask);
    col += uAccentColor * (major * pulse * 0.52 + crossNode * 0.25) * mask;

    // Gentle matte obsidian horizon blend
    float alpha = clamp((minor * 0.26 + major * 0.44 + crossNode * 0.25 + pulse * major * 0.35) * mask, 0.0, 0.92);

    gl_FragColor = vec4(col, alpha);
  }
`;

export default function GridFloorShader() {
  const matRef = useRef(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color("#0a0a0a") },
      uMinorColor: { value: new THREE.Color("#3b3f4a") },
      uMajorColor: { value: new THREE.Color("#7f7a6e") },
      uAccentColor: { value: new THREE.Color("#E8470A") },
    }),
    []
  );

  useEffect(() => {
    const mat = matRef.current;
    return () => {
      mat?.dispose?.();
    };
  }, []);

  useFrame((_, delta) => {
    if (matRef.current) {
      matRef.current.uniforms.uTime.value += Math.min(delta, 0.05);
    }
  });

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -0.02, -48]}
      frustumCulled={false}
    >
      <planeGeometry args={[64, 150, 1, 1]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
