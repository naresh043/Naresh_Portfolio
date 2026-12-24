import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { SCENE_COLORS, ZONE_Z } from "../sceneConstants";
import { scrollStore } from "../ScrollStore";

function createPlaceholderTexture(order, title) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 480;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#101114";
  ctx.fillRect(0, 0, 1024, 480);

  // Drafting grid
  ctx.strokeStyle = "rgba(234, 228, 213, 0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x < 1024; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 480);
    ctx.stroke();
  }
  for (let y = 0; y < 480; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  ctx.strokeStyle = "#E8470A";
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 976, 432);

  ctx.fillStyle = "#E8470A";
  ctx.font = "600 26px monospace";
  ctx.fillText(`${order || "00"} // NARESH.DEV ARCHIVE`, 60, 100);

  ctx.fillStyle = "#EAE4D5";
  ctx.font = "700 54px sans-serif";
  ctx.fillText((title || "PROJECT").slice(0, 26).toUpperCase(), 60, 260);

  ctx.fillStyle = "rgba(234,228,213,0.55)";
  ctx.font = "400 22px monospace";
  ctx.fillText("SCREENSHOT PREVIEW UNAVAILABLE", 60, 340);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function ProjectPlinth({ project, index, total, position, rotationY }) {
  const groupRef = useRef(null);
  const rimRef = useRef(null);
  const [texture, setTexture] = useState(null);

  const placeholderTex = useMemo(
    () => createPlaceholderTexture(project.order, project.shortTitle || project.title),
    [project.order, project.shortTitle, project.title]
  );

  useEffect(() => {
    let disposed = false;
    let loadedTex = null;
    const src = project.image;

    if (!src) {
      return () => {
        placeholderTex.dispose();
      };
    }

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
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
        loadedTex = tex;
        setTexture(tex);
      },
      undefined,
      () => {
        if (!disposed) setTexture(placeholderTex);
      }
    );

    return () => {
      disposed = true;
      loadedTex?.dispose();
      placeholderTex.dispose();
    };
  }, [project.image, placeholderTex]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const isFocused = scrollStore.focusedProjectIndex === index;
    const targetY = isFocused ? 0.34 : Math.sin(state.clock.elapsedTime * 0.45 + index) * 0.04;
    const targetRotY = rotationY + (isFocused ? -rotationY * 0.55 : 0);

    if (groupRef.current) {
      groupRef.current.position.y = THREE.MathUtils.damp(
        groupRef.current.position.y,
        targetY,
        4.5,
        delta
      );
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        targetRotY,
        4.5,
        delta
      );
    }

    if (rimRef.current) {
      const targetEmissive = isFocused ? 2.1 : 0.45;
      rimRef.current.emissiveIntensity = THREE.MathUtils.damp(
        rimRef.current.emissiveIntensity,
        targetEmissive,
        5,
        delta
      );
    }
  });

  // Architectural arc balance
  void total;

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, rotationY, 0]}
    >
      {/* Heavy Concrete Pedestal Plinth */}
      <RoundedBox args={[3.35, 1.05, 0.85]} radius={0.04} smoothness={2} position={[0, 0.52, 0]}>
        <meshStandardMaterial color="#21252f" roughness={0.74} metalness={0.28} />
      </RoundedBox>

      {/* Machined top collar */}
      <mesh position={[0, 1.06, 0]}>
        <boxGeometry args={[3.42, 0.06, 0.92]} />
        <meshStandardMaterial color="#343a47" roughness={0.3} metalness={0.88} />
      </mesh>

      {/* Luminous index trim along plinth front edge */}
      <mesh position={[0, 1.06, 0.465]}>
        <boxGeometry args={[2.1, 0.03, 0.03]} />
        <meshStandardMaterial
          ref={rimRef}
          color={SCENE_COLORS.vermilion}
          emissive={SCENE_COLORS.vermilion}
          emissiveIntensity={0.45}
          toneMapped={false}
        />
      </mesh>

      {/* Steel display stanchions */}
      <mesh position={[-1.0, 1.32, -0.05]}>
        <boxGeometry args={[0.1, 0.52, 0.14]} />
        <meshStandardMaterial color="#343740" roughness={0.28} metalness={0.92} />
      </mesh>
      <mesh position={[1.0, 1.32, -0.05]}>
        <boxGeometry args={[0.1, 0.52, 0.14]} />
        <meshStandardMaterial color="#343740" roughness={0.28} metalness={0.92} />
      </mesh>

      {/* Panoramic 2.1:1 Display Frame */}
      <group position={[0, 2.24, 0.06]} rotation={[-0.08, 0, 0]}>
        <RoundedBox args={[3.52, 1.72, 0.12]} radius={0.03} smoothness={2}>
          <meshStandardMaterial color="#16181d" roughness={0.35} metalness={0.86} />
        </RoundedBox>

        {/* Real Project Screenshot Plane (muted calibration prevents white blowout) */}
        <mesh position={[0, 0, 0.068]}>
          <planeGeometry args={[3.32, 1.54]} />
          <meshBasicMaterial
            map={texture || placeholderTex}
            color="#c7c2b9"
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

export default function ProjectPlinths({ projects = [] }) {
  const displayProjects = useMemo(() => projects.slice(0, 3), [projects]);

  // Curved gallery arc anchored firmly on right side opposite left HTML cards
  const layout = [
    { position: [-0.25, 0, ZONE_Z.projects + 0.5], rotationY: 0.2 },
    { position: [3.2, 0, ZONE_Z.projects - 0.85], rotationY: -0.18 },
    { position: [6.4, 0, ZONE_Z.projects + 0.8], rotationY: -0.52 },
  ];

  return (
    <group>
      {/* Low gallery stage platform */}
      <mesh position={[3.0, 0.03, ZONE_Z.projects - 0.2]}>
        <boxGeometry args={[12.5, 0.06, 5.2]} />
        <meshStandardMaterial color="#181b22" roughness={0.82} metalness={0.24} />
      </mesh>

      {displayProjects.map((project, idx) => (
        <ProjectPlinth
          key={project.id || project.slug}
          project={project}
          index={idx}
          total={displayProjects.length}
          position={layout[idx]?.position || [idx * 3.8 - 2, 0, ZONE_Z.projects]}
          rotationY={layout[idx]?.rotationY || 0}
        />
      ))}
    </group>
  );
}
