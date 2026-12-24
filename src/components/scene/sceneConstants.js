export const SCENE_COLORS = {
  obsidian: "#0a0a0a",
  concrete: "#141416",
  gunmetal: "#1f2126",
  steel: "#3a3d45",
  bone: "#EAE4D5",
  vermilion: "#E8470A",
  indigo: "#6366F1",
  emerald: "#10B981",
  stateBlue: "#38BDF8",
  securityRose: "#F43F5E",
};

export const STOP_IDS = [
  "stop-hero",
  "stop-projects",
  "stop-architecture",
  "stop-skills",
  "stop-journey",
  "stop-activity",
  "stop-contact",
];

export const STOP_LABELS = [
  { index: "00", label: "IDENTITY CORE" },
  { index: "01", label: "PROJECT EXHIBITION" },
  { index: "02", label: "ENGINEERING CORE" },
  { index: "03", label: "TECH ECOSYSTEM" },
  { index: "04", label: "CAREER JOURNEY" },
  { index: "05", label: "DEV ACTIVITY" },
  { index: "06", label: "FINAL HORIZON" },
];

export const ZONE_Z = {
  hero: 0,
  projects: -16,
  architecture: -33,
  skills: -50,
  journey: -67,
  activity: -84,
  contact: -102,
};

/**
 * Separate desktop vs mobile camera choreography.
 * Desktop places monuments opposite primary editorial HTML columns so copy stays crisp.
 */
export const CAMERA_STOPS_DESKTOP = [
  // 00: Identity Core (full monument + 3 orbital rings cleanly framed on right)
  { pos: [0.35, 2.55, 10.6], target: [-1.15, 2.15, 0] },
  // 01: Project Exhibition (arc of angled plinths opposite left editorial cards)
  { pos: [-1.0, 2.15, -7.2], target: [1.3, 1.55, -16.5] },
  // 02: Engineering Core (signature 3/4 exploded 4-tier MERN stack machine)
  { pos: [4.6, 4.15, -23.2], target: [-1.15, 2.2, -33.2] },
  // 03: Technical Ecosystem (machined concentric ring lattice on left)
  { pos: [-4.4, 3.7, -40.8], target: [0.85, 1.55, -50.2] },
  // 04: Career Journey (vertical brushed steel milestone columns on right)
  { pos: [4.2, 2.85, -57.6], target: [-0.85, 2.0, -67.2] },
  // 05: Developer Activity (InstancedMesh architectural data matrix on right)
  { pos: [0.4, 2.3, -73.4], target: [-1.0, 1.8, -84.2] },
  // 06: Contact Horizon (monumental aperture portal centered behind CTA)
  { pos: [0.0, 2.25, -89.6], target: [0.0, 2.15, -102.5] },
];

export const CAMERA_STOPS_MOBILE = [
  // 00: Pushes monument into clean upper viewport window above mobile hero copy
  { pos: [0, 3.05, 11.4], target: [0, 1.55, 0] },
  // 01: Straight-on gallery sweep
  { pos: [0, 2.4, -5.6], target: [0, 1.45, -16.5] },
  // 02: Wider elevated view of exploded stack
  { pos: [2.8, 4.5, -21.2], target: [0, 2.0, -33.2] },
  // 03: Elevated lattice view
  { pos: [-2.4, 4.5, -39.0], target: [0, 1.4, -50.2] },
  // 04: Front-angled milestone columns
  { pos: [2.4, 3.1, -55.4], target: [0, 1.9, -67.2] },
  // 05: Matrix view
  { pos: [0, 2.5, -70.8], target: [0, 1.75, -84.2] },
  // 06: Portal centered
  { pos: [0, 2.25, -87.4], target: [0, 2.1, -102.5] },
];

export const CATEGORY_COLORS = {
  Frontend: SCENE_COLORS.vermilion,
  State: SCENE_COLORS.stateBlue,
  Backend: SCENE_COLORS.indigo,
  Database: SCENE_COLORS.emerald,
  Security: SCENE_COLORS.securityRose,
  Tools: SCENE_COLORS.bone,
};
