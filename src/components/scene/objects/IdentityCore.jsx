import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import fallbackPortrait from "../../../assets/optimized/naresh-portrait.webp";
import { SCENE_COLORS, ZONE_Z } from "../sceneConstants";
import { scrollStore } from "../ScrollStore";

function useSafeTexture(url, fallbackUrl) {
  const [texture, setTexture] = useState(null);

  useEffect(() => {
    let disposed = false;
    let activeTex = null;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");

    const loadUrl = (src, isFallback) => {
      loader.load(
        src,
        (tex) => {
          if (disposed) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          tex.wrapS = THREE.ClampToEdgeWrapping;
          tex.wrapT = THREE.ClampToEdgeWrapping;
          // Aspect-preserving cover crop centered slightly right-of-center on Naresh's face
          const img = tex.image;
          if (img && img.width && img.height) {
            const imgAspect = img.width / img.height;
            const targetAspect = 2.04 / 2.2;
            if (imgAspect > targetAspect) {
              const s = targetAspect / imgAspect;
              tex.repeat.set(s, 1);
              tex.offset.set(Math.min(1 - s, Math.max(0, (1 - s) * 0.56)), 0);
            } else {
              const s = imgAspect / targetAspect;
              tex.repeat.set(1, s);
              tex.offset.set(0, (1 - s) * 0.5);
            }
          }
          tex.needsUpdate = true;
          activeTex = tex;
          setTexture(tex);
        },
        undefined,
        () => {
          if (!isFallback && fallbackUrl && src !== fallbackUrl) {
            loadUrl(fallbackUrl, true);
          }
        }
      );
    };

    const resolved =
      url && (url.startsWith("/") || /^https?:\/\//i.test(url))
        ? url
        : fallbackUrl;
    loadUrl(resolved || fallbackUrl, resolved === fallbackUrl);

    return () => {
      disposed = true;
      activeTex?.dispose();
    };
  }, [url, fallbackUrl]);

  return texture;
}

export default function IdentityCore({ avatarUrl, isMobile = false }) {
  const coreGroupRef = useRef(null);
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);
  const ring3Ref = useRef(null);
  const innerFrameRef = useRef(null);
  const portraitTexture = useSafeTexture(avatarUrl, fallbackPortrait);

  const ringGeoms = useMemo(() => {
    const r1 = new THREE.TorusGeometry(2.15, 0.022, 16, 96);
    const r2 = new THREE.TorusGeometry(2.58, 0.016, 16, 96);
    const r3 = new THREE.TorusGeometry(2.98, 0.012, 12, 96);
    const arc1 = new THREE.TorusGeometry(1.78, 0.036, 12, 64, Math.PI * 0.72);
    return { r1, r2, r3, arc1 };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(ringGeoms).forEach((g) => g.dispose());
    };
  }, [ringGeoms]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    if (coreGroupRef.current) {
      const targetRotY =
        (isMobile ? 0 : -0.18) + scrollStore.pointerX * (isMobile ? 0.04 : 0.16);
      const targetRotX = scrollStore.pointerY * (isMobile ? 0.02 : 0.08);
      coreGroupRef.current.rotation.y = THREE.MathUtils.damp(
        coreGroupRef.current.rotation.y,
        targetRotY + Math.sin(t * 0.32) * 0.04,
        3.2,
        delta
      );
      coreGroupRef.current.rotation.x = THREE.MathUtils.damp(
        coreGroupRef.current.rotation.x,
        targetRotX,
        3.2,
        delta
      );
      coreGroupRef.current.position.y = 2.45 + Math.sin(t * 0.55) * 0.06;
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.14;
      ring1Ref.current.rotation.x = Math.PI * 0.36 + Math.sin(t * 0.25) * 0.08;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.1;
      ring2Ref.current.rotation.y = Math.PI * 0.22 + Math.cos(t * 0.2) * 0.08;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.z = t * 0.06;
    }
    if (innerFrameRef.current) {
      innerFrameRef.current.rotation.z = -t * 0.08;
    }
  });

  const anchorX = isMobile ? 0 : 1.7;
  const anchorY = isMobile ? 2.55 : 0.2;
  const scale = isMobile ? 0.56 : 0.92;

  return (
    <group position={[anchorX, anchorY, ZONE_Z.hero]} scale={scale}>
      {/* Grounded Architectural Concrete Plinth */}
      <group position={[0, 0, 0]}>
        <RoundedBox args={[4.4, 0.24, 3.2]} radius={0.04} smoothness={2} position={[0, 0.12, 0]}>
          <meshStandardMaterial
            color="#111215"
            roughness={0.86}
            metalness={0.18}
          />
        </RoundedBox>
        <mesh position={[0, 0.245, 0]}>
          <boxGeometry args={[3.9, 0.025, 2.7]} />
          <meshStandardMaterial
            color="#1d1f24"
            roughness={0.5}
            metalness={0.7}
          />
        </mesh>
        {/* Subtle inset vermilion floor rail */}
        <mesh position={[0, 0.255, 1.32]}>
          <boxGeometry args={[2.6, 0.02, 0.04]} />
          <meshStandardMaterial
            color={SCENE_COLORS.vermilion}
            emissive={SCENE_COLORS.vermilion}
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Main Sculptural Identity Monument */}
      <group ref={coreGroupRef} position={[0, 2.45, 0]}>
        {/* Outer matte obsidian structural housing */}
        <RoundedBox args={[2.52, 2.76, 0.34]} radius={0.06} smoothness={3}>
          <meshStandardMaterial
            color="#121317"
            roughness={0.42}
            metalness={0.78}
          />
        </RoundedBox>

        {/* Left & Right machined vertical bracket ribs */}
        <mesh position={[-1.36, 0, 0.08]}>
          <boxGeometry args={[0.1, 2.98, 0.42]} />
          <meshStandardMaterial color="#2a2d34" roughness={0.3} metalness={0.92} />
        </mesh>
        <mesh position={[1.36, 0, 0.08]}>
          <boxGeometry args={[0.1, 2.98, 0.42]} />
          <meshStandardMaterial color="#2a2d34" roughness={0.3} metalness={0.92} />
        </mesh>

        {/* Precision corner vermilion datum brackets */}
        {[
          [-1.2, 1.32],
          [1.2, 1.32],
          [-1.2, -1.32],
          [1.2, -1.32],
        ].map(([bx, by], i) => (
          <mesh key={i} position={[bx, by, 0.2]}>
            <boxGeometry args={[0.16, 0.05, 0.05]} />
            <meshStandardMaterial
              color={SCENE_COLORS.vermilion}
              emissive={SCENE_COLORS.vermilion}
              emissiveIntensity={1.7}
              toneMapped={false}
            />
          </mesh>
        ))}

        {/* Recessed warm rim bezel around portrait */}
        <mesh position={[0, 0, 0.16]}>
          <boxGeometry args={[2.16, 2.34, 0.04]} />
          <meshStandardMaterial
            color="#202228"
            roughness={0.28}
            metalness={0.85}
          />
        </mesh>

        {/* Actual Developer Portrait Plane (unlit calibrated tone so lights never blow it white) */}
        <mesh position={[0, 0, 0.195]}>
          <planeGeometry args={[2.04, 2.2]} />
          {portraitTexture ? (
            <meshBasicMaterial
              map={portraitTexture}
              color="#ece9e2"
              toneMapped={false}
            />
          ) : (
            <meshStandardMaterial color="#1f232c" roughness={0.6} />
          )}
        </mesh>

        {/* Architectural Rear Structural Core Fins */}
        {[-0.7, 0, 0.7].map((fx) => (
          <mesh key={fx} position={[fx, 0, -0.32]}>
            <boxGeometry args={[0.14, 2.4, 0.34]} />
            <meshStandardMaterial
              color="#1b1d22"
              roughness={0.38}
              metalness={0.84}
            />
          </mesh>
        ))}

        {/* Glowing rear vermilion backlight strip */}
        <mesh position={[0, 0, -0.22]}>
          <boxGeometry args={[2.3, 2.5, 0.04]} />
          <meshStandardMaterial
            color={SCENE_COLORS.vermilion}
            emissive={SCENE_COLORS.vermilion}
            emissiveIntensity={0.95}
            transparent
            opacity={0.5}
          />
        </mesh>

        {/* Precision Orbital Stack Rings (Frontend / Backend / Tools) */}
        <group ref={ring1Ref}>
          <mesh geometry={ringGeoms.r1}>
            <meshStandardMaterial
              color={SCENE_COLORS.vermilion}
              emissive={SCENE_COLORS.vermilion}
              emissiveIntensity={0.9}
              roughness={0.2}
              metalness={0.9}
            />
          </mesh>
          <mesh position={[2.15, 0, 0]}>
            <boxGeometry args={[0.14, 0.14, 0.14]} />
            <meshStandardMaterial
              color={SCENE_COLORS.vermilion}
              emissive={SCENE_COLORS.vermilion}
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
        </group>

        <group ref={ring2Ref}>
          <mesh geometry={ringGeoms.r2}>
            <meshStandardMaterial
              color={SCENE_COLORS.indigo}
              emissive={SCENE_COLORS.indigo}
              emissiveIntensity={0.75}
              roughness={0.25}
              metalness={0.88}
            />
          </mesh>
          <mesh position={[-2.58, 0, 0]}>
            <boxGeometry args={[0.13, 0.13, 0.13]} />
            <meshStandardMaterial
              color={SCENE_COLORS.indigo}
              emissive={SCENE_COLORS.indigo}
              emissiveIntensity={1.5}
              toneMapped={false}
            />
          </mesh>
        </group>

        <group ref={ring3Ref} rotation={[Math.PI * 0.44, -0.35, 0]}>
          <mesh geometry={ringGeoms.r3}>
            <meshStandardMaterial
              color={SCENE_COLORS.emerald}
              emissive={SCENE_COLORS.emerald}
              emissiveIntensity={0.5}
              roughness={0.35}
              metalness={0.82}
              transparent
              opacity={0.72}
            />
          </mesh>
        </group>

        <group ref={innerFrameRef} position={[0, 0, 0.25]}>
          <mesh geometry={ringGeoms.arc1}>
            <meshStandardMaterial
              color={SCENE_COLORS.bone}
              roughness={0.25}
              metalness={0.92}
              transparent
              opacity={0.55}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
