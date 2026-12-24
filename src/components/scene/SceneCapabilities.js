/**
 * Adaptive WebGL & device tier detection so mid-range Android, reduced-motion users,
 * save-data visitors, and non-WebGL browsers get safe, battery-friendly experiences.
 */
export function detectWebGLSupport() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    if (!gl) return false;
    const ext = gl.getExtension("WEBGL_lose_context");
    ext?.loseContext?.();
    return true;
  } catch {
    return false;
  }
}

export function getSceneCapabilities() {
  if (typeof window === "undefined") {
    return {
      tier: "static",
      webgl: false,
      isMobile: false,
      reducedMotion: true,
      maxDpr: 1,
      particleCount: 0,
      enableEnvironment: false,
      enableReflections: false,
      frameloop: "demand",
      reason: "ssr",
    };
  }

  const reducedMotion = Boolean(
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
  if (reducedMotion) {
    return {
      tier: "static",
      webgl: false,
      isMobile: window.innerWidth < 768,
      reducedMotion: true,
      maxDpr: 1,
      particleCount: 0,
      enableEnvironment: false,
      enableReflections: false,
      frameloop: "demand",
      reason: "reduced-motion",
    };
  }

  const saveData = Boolean(navigator.connection?.saveData);
  const deviceMemory = Number(navigator.deviceMemory || 0);
  const cores = Number(navigator.hardwareConcurrency || 0);
  const isMobile =
    window.innerWidth < 768 ||
    Boolean(window.matchMedia?.("(pointer: coarse)").matches && window.innerWidth < 1024);

  if (saveData || (deviceMemory > 0 && deviceMemory <= 2)) {
    return {
      tier: "static",
      webgl: false,
      isMobile,
      reducedMotion: false,
      maxDpr: 1,
      particleCount: 0,
      enableEnvironment: false,
      enableReflections: false,
      frameloop: "demand",
      reason: "low-power-or-save-data",
    };
  }

  const webgl = detectWebGLSupport();
  if (!webgl) {
    return {
      tier: "static",
      webgl: false,
      isMobile,
      reducedMotion: false,
      maxDpr: 1,
      particleCount: 0,
      enableEnvironment: false,
      enableReflections: false,
      frameloop: "demand",
      reason: "no-webgl",
    };
  }

  if (isMobile) {
    return {
      tier: "low",
      webgl: true,
      isMobile: true,
      reducedMotion: false,
      maxDpr: 1.25,
      particleCount: 70,
      enableEnvironment: true,
      enableReflections: false,
      frameloop: "always",
      reason: "mobile",
    };
  }

  if ((cores > 0 && cores <= 4) || (deviceMemory > 0 && deviceMemory <= 4)) {
    return {
      tier: "medium",
      webgl: true,
      isMobile: false,
      reducedMotion: false,
      maxDpr: 1.5,
      particleCount: 150,
      enableEnvironment: true,
      enableReflections: false,
      frameloop: "always",
      reason: "balanced-laptop",
    };
  }

  return {
    tier: "high",
    webgl: true,
    isMobile: false,
    reducedMotion: false,
    maxDpr: 2,
    particleCount: 240,
    enableEnvironment: true,
    enableReflections: true,
    frameloop: "always",
    reason: "capable-desktop",
  };
}
