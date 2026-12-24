import { Environment, Lightformer } from "@react-three/drei";
import { SCENE_COLORS, ZONE_Z } from "./sceneConstants";

/**
 * Procedural studio lighting rig — 0 KB HDRI download.
 * Elevated key/rim contrast so dark architectural metal, concrete monoliths,
 * and plate surfaces separate crisply from #0a0a0a obsidian backdrop.
 */
export default function EnvironmentRig({ enableEnvironment = true }) {
  return (
    <>
      <color attach="background" args={[SCENE_COLORS.obsidian]} />
      <fogExp2 attach="fog" args={[SCENE_COLORS.obsidian, 0.044]} />

      <ambientLight intensity={0.58} color="#ddd6c9" />
      <hemisphereLight
        args={["#f2ece0", "#181b22", 0.88]}
        position={[0, 28, -45]}
      />

      {/* Strong front-right architectural key light */}
      <directionalLight
        position={[12, 16, 14]}
        intensity={2.15}
        color="#f8f1e5"
      />
      {/* Cool brushed-steel rim light for volume edge separation */}
      <directionalLight
        position={[-14, 10, -28]}
        intensity={1.35}
        color="#a4b4ff"
      />
      {/* Secondary upper-rear kicker illuminating columns & plates */}
      <directionalLight
        position={[6, 12, -88]}
        intensity={1.1}
        color="#f5efe2"
      />

      {/* Local accent pool lights pinned to hero, architecture, journey & contact */}
      <pointLight
        position={[4.2, 3.2, ZONE_Z.hero + 3.4]}
        intensity={24}
        distance={16}
        decay={2}
        color={SCENE_COLORS.vermilion}
      />
      <pointLight
        position={[-3.2, 4.0, ZONE_Z.architecture + 3.0]}
        intensity={22}
        distance={18}
        decay={2}
        color={SCENE_COLORS.indigo}
      />
      <pointLight
        position={[3.6, 2.0, ZONE_Z.architecture - 1.5]}
        intensity={18}
        distance={16}
        decay={2}
        color={SCENE_COLORS.emerald}
      />
      <pointLight
        position={[-2.5, 4.5, ZONE_Z.journey + 4.5]}
        intensity={22}
        distance={18}
        decay={2}
        color="#e5e0d5"
      />
      <pointLight
        position={[2.0, 3.4, ZONE_Z.activity + 4.5]}
        intensity={22}
        distance={18}
        decay={2}
        color="#f0e8da"
      />
      <pointLight
        position={[0, 2.8, ZONE_Z.contact + 3.8]}
        intensity={26}
        distance={20}
        decay={2}
        color={SCENE_COLORS.vermilion}
      />

      {enableEnvironment && (
        <Environment resolution={256} frames={1}>
          {/* Bright overhead architectural strip light */}
          <Lightformer
            form="rect"
            intensity={3.2}
            color="#f8f2e7"
            scale={[22, 3.5, 1]}
            position={[0, 9, -2]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          {/* Front soft fill lightbar */}
          <Lightformer
            form="rect"
            intensity={1.9}
            color="#e7e1d5"
            scale={[18, 4, 1]}
            position={[0, 3, 12]}
            rotation={[0, Math.PI, 0]}
          />
          {/* Vermilion edge reflection blade */}
          <Lightformer
            form="rect"
            intensity={3.4}
            color={SCENE_COLORS.vermilion}
            scale={[1.8, 10, 1]}
            position={[10, 3, 2]}
            rotation={[0, -Math.PI / 2, 0]}
          />
          {/* Cool indigo counter-blade */}
          <Lightformer
            form="rect"
            intensity={2.6}
            color={SCENE_COLORS.indigo}
            scale={[2.4, 9, 1]}
            position={[-10, 4, -4]}
            rotation={[0, Math.PI / 2, 0]}
          />
          {/* Ground bounce strip */}
          <Lightformer
            form="rect"
            intensity={0.95}
            color="#353945"
            scale={[30, 30, 1]}
            position={[0, -5, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          />
        </Environment>
      )}
    </>
  );
}
