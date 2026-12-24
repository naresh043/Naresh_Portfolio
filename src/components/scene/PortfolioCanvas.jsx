import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import EnvironmentRig from "./EnvironmentRig";
import GridFloorShader from "./GridFloorShader";
import AmbientParticles from "./AmbientParticles";
import CameraRig from "./CameraRig";
import IdentityCore from "./objects/IdentityCore";
import ProjectPlinths from "./objects/ProjectPlinths";
import StackExplosion from "./objects/StackExplosion";
import TechEcosystem from "./objects/TechEcosystem";
import JourneyMonoliths from "./objects/JourneyMonoliths";
import ActivityMatrix from "./objects/ActivityMatrix";
import ContactHorizon from "./objects/ContactHorizon";
import StaticStageFallback from "./StaticStageFallback";
import ZoneGroup from "./ZoneGroup";
import { scrollStore, updatePointer } from "./ScrollStore";
import { STOP_LABELS } from "./sceneConstants";

function Debug3DOverlay({ tier }) {
  const [snap, setSnap] = useState({
    fps: 0,
    drawCalls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0,
    stop: 0,
    progress: 0,
  });

  useEffect(() => {
    const id = window.setInterval(() => {
      setSnap({
        ...scrollStore.debugStats,
        stop: scrollStore.activeStop,
        progress: scrollStore.progress,
      });
    }, 500);
    return () => window.clearInterval(id);
  }, []);

  const stopInfo = STOP_LABELS[snap.stop] || STOP_LABELS[0];

  return (
    <div
      aria-hidden="true"
      className="no-print font-mono-code pointer-events-none fixed bottom-3 left-1/2 z-50 -translate-x-1/2 border border-[#E8470A]/45 bg-black/88 px-3 py-1.5 text-[9px] whitespace-nowrap text-[#EAE4D5] backdrop-blur-md"
    >
      <span className="font-semibold text-[#E8470A]">{tier.toUpperCase()}</span>
      {" // "}FPS {snap.fps} | CALLS {snap.drawCalls} | TRIS {snap.triangles} | GEOM{" "}
      {snap.geometries} | TEX {snap.textures} | STOP {stopInfo.index}{" "}
      {stopInfo.label} ({(snap.progress * 100).toFixed(0)}%)
    </div>
  );
}

/**
 * Single persistent lazy-loaded Home WebGL stage behind crisp accessible HTML sections.
 */
export default function PortfolioCanvas({
  capabilities,
  profile,
  projects,
  skills,
  experience,
  education,
  contributionsData,
  onReady,
}) {
  const [dpr, setDpr] = useState(Math.min(capabilities.maxDpr || 1.5, 2));
  const [contextLost, setContextLost] = useState(false);
  const [tabVisible, setTabVisible] = useState(
    () => typeof document === "undefined" || !document.hidden
  );

  const showDebug =
    import.meta.env.DEV &&
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("debug3d") === "1";

  useEffect(() => {
    const onPointerMove = (e) => {
      if (e.pointerType === "mouse") {
        updatePointer(e.clientX, e.clientY);
      }
    };
    const onVisibility = () => {
      setTabVisible(!document.hidden);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  if (contextLost) {
    return <StaticStageFallback />;
  }

  return (
    <>
      <div
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-0 z-0 bg-[#0a0a0a]"
      >
        <Canvas
          dpr={dpr}
          frameloop={tabVisible ? capabilities.frameloop : "demand"}
          camera={{
            fov: capabilities.isMobile ? 48 : 38,
            near: 0.1,
            far: 180,
            position: capabilities.isMobile ? [0, 3.05, 11.4] : [0.35, 2.55, 10.6],
          }}
          gl={{
            antialias: capabilities.tier !== "low",
            powerPreference: "high-performance",
            alpha: false,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          onCreated={({ gl }) => {
            const dom = gl.domElement;
            const handleLost = (e) => {
              e.preventDefault();
              setContextLost(true);
            };
            const handleRestored = () => {
              setContextLost(false);
            };
            dom.addEventListener("webglcontextlost", handleLost, false);
            dom.addEventListener("webglcontextrestored", handleRestored, false);
            onReady?.();
          }}
        >
          <PerformanceMonitor
            onDecline={() =>
              setDpr((curr) => Math.max(1, Number((curr - 0.25).toFixed(2))))
            }
            onIncline={() =>
              setDpr((curr) =>
                Math.min(capabilities.maxDpr || 1.5, Number((curr + 0.15).toFixed(2)))
              )
            }
          />

          <EnvironmentRig enableEnvironment={capabilities.enableEnvironment} />
          <GridFloorShader />
          <AmbientParticles count={capabilities.particleCount} />

          <CameraRig isMobile={capabilities.isMobile} showDebug={showDebug} />

          {/* 7 Proximity-Culled Architectural Camera Stops (kills bleed & cuts draw calls) */}
          <ZoneGroup stopIndex={0} radius={0.85}>
            <IdentityCore
              avatarUrl={profile?.avatarUrl}
              isMobile={capabilities.isMobile}
            />
          </ZoneGroup>
          <ZoneGroup stopIndex={1} radius={0.88}>
            <ProjectPlinths projects={projects} />
          </ZoneGroup>
          <ZoneGroup stopIndex={2} radius={0.72}>
            <StackExplosion isMobile={capabilities.isMobile} />
          </ZoneGroup>
          <ZoneGroup stopIndex={3} radius={0.74}>
            <TechEcosystem skills={skills} isMobile={capabilities.isMobile} />
          </ZoneGroup>
          <ZoneGroup stopIndex={4} radius={0.88}>
            <JourneyMonoliths
              experience={experience}
              education={education}
              isMobile={capabilities.isMobile}
            />
          </ZoneGroup>
          <ZoneGroup stopIndex={5} radius={0.88}>
            <ActivityMatrix
              contributionsData={contributionsData}
              isMobile={capabilities.isMobile}
            />
          </ZoneGroup>
          <ZoneGroup stopIndex={6} radius={0.95}>
            <ContactHorizon />
          </ZoneGroup>
        </Canvas>
      </div>

      {showDebug && <Debug3DOverlay tier={capabilities.tier} />}
      <div
        aria-hidden="true"
        className="no-print studio-grain pointer-events-none fixed inset-0 z-[1]"
      />
    </>
  );
}
