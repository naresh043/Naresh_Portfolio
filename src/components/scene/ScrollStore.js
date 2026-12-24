/**
 * Mutable ref-based scroll & pointer store shared between Lenis/DOM and R3F.
 * Zero React re-renders per frame — CameraRig and scene meshes read directly inside useFrame.
 */
export const scrollStore = {
  scrollY: 0,
  maxScroll: 1,
  progress: 0, // 0..1 across current document
  velocity: 0,
  pointerX: 0, // -1..1
  pointerY: 0, // -1..1
  activeStop: 0, // 0..6
  focusedProjectIndex: -1,
  focusedStackStage: 0,
  focusedSkillCategory: "All",
  sectionBounds: {}, // { [stopId]: { top, height, center } } in scroll px
  sectionProgress: {}, // { [stopId]: 0..1 }
  debugStats: {
    fps: 0,
    drawCalls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0,
  },
};

export function updateScrollState(scrollY, maxScroll, velocity = 0) {
  const safeMax = Math.max(maxScroll, 1);
  scrollStore.scrollY = scrollY;
  scrollStore.maxScroll = safeMax;
  scrollStore.progress = Math.min(1, Math.max(0, scrollY / safeMax));
  scrollStore.velocity = velocity;
}

export function setFocusedProjectIndex(idx) {
  scrollStore.focusedProjectIndex = idx;
}

export function setFocusedStackStage(stage) {
  scrollStore.focusedStackStage = stage;
}

export function setFocusedSkillCategory(category) {
  scrollStore.focusedSkillCategory = category;
}

export function resetScrollStoreForRoute() {
  scrollStore.scrollY = 0;
  scrollStore.progress = 0;
  scrollStore.velocity = 0;
  scrollStore.activeStop = 0;
  scrollStore.focusedProjectIndex = -1;
  scrollStore.sectionBounds = {};
  scrollStore.sectionProgress = {};
}

export function updatePointer(clientX, clientY) {
  const w = window.innerWidth || 1;
  const h = window.innerHeight || 1;
  scrollStore.pointerX = Math.min(1, Math.max(-1, (clientX / w) * 2 - 1));
  scrollStore.pointerY = Math.min(1, Math.max(-1, -((clientY / h) * 2 - 1)));
}

/**
 * Measures actual DOM section offsets so camera stops always stay locked to real
 * HTML content across desktop, tablet, mobile, dynamic API data, and font reflows.
 */
export function measureSectionStops(stopIds) {
  const docHeight = Math.max(
    document.documentElement.scrollHeight - window.innerHeight,
    1
  );
  const vh = window.innerHeight || 900;
  const scrollY = window.scrollY || 0;
  const bounds = {};

  for (const id of stopIds) {
    const el = document.getElementById(id);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    const top = rect.top + scrollY;
    const height = Math.max(rect.height, 1);
    bounds[id] = {
      top,
      height,
      bottom: top + height,
      center: top + height * 0.5,
      startNorm: Math.min(1, Math.max(0, (top - vh * 0.35) / docHeight)),
      endNorm: Math.min(1, Math.max(0, (top + height - vh * 0.65) / docHeight)),
    };
  }

  scrollStore.maxScroll = docHeight;
  scrollStore.sectionBounds = bounds;
}

/**
 * Smoothly computes a continuous float stop index (0..stopIds.length-1)
 * anchored to real DOM viewport positions so forward & reverse scroll always align.
 */
export function computeContinuousStop(stopIds) {
  const vh = window.innerHeight || 900;
  const focusY = scrollStore.scrollY + vh * 0.48;
  const bounds = scrollStore.sectionBounds;

  const centers = [];
  for (let i = 0; i < stopIds.length; i += 1) {
    const b = bounds[stopIds[i]];
    if (b) {
      // Hero locks to top; tall sticky stack pins toward top-middle
      const anchor = i === 0 ? b.top + vh * 0.42 : b.top + Math.min(b.height * 0.4, vh * 0.55);
      centers.push({ i, anchor, b });
    }
  }

  if (centers.length === 0) return scrollStore.progress * (stopIds.length - 1);
  if (focusY <= centers[0].anchor) return centers[0].i;

  for (let k = 0; k < centers.length - 1; k += 1) {
    const curr = centers[k];
    const next = centers[k + 1];
    if (focusY >= curr.anchor && focusY <= next.anchor) {
      const span = Math.max(next.anchor - curr.anchor, 1);
      const t = Math.min(1, Math.max(0, (focusY - curr.anchor) / span));
      // Gentle smoothstep easing between stops
      const eased = t * t * (3 - 2 * t);
      return curr.i + (next.i - curr.i) * eased;
    }
  }

  return centers[centers.length - 1].i;
}
