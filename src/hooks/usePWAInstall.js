import { useCallback, useEffect, useSyncExternalStore } from "react";

const DISMISS_KEY = "naresh_pwa_install_dismissed_at";
const INSTALLED_KEY = "naresh_pwa_installed";
const DISMISS_COOLDOWN_MS = 14 * 24 * 60 * 60 * 1000; // 14 days

function checkStandalone() {
  if (typeof window === "undefined") return false;
  const displayStandalone = window.matchMedia?.("(display-mode: standalone)").matches;
  const displayMinimal = window.matchMedia?.("(display-mode: minimal-ui)").matches;
  const iosStandalone = window.navigator?.standalone === true;
  return Boolean(displayStandalone || displayMinimal || iosStandalone);
}

function checkIOSSafari() {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }
  const ua = navigator.userAgent || "";
  const isIOSDevice =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!isIOSDevice) return false;
  // Exclude third-party iOS browsers and in-app WebViews that do not expose Safari's Add to Home Screen share flow reliably
  const isOtherBrowser =
    /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|FBAN|FBAV|Instagram|LinkedInApp|GSA|Twitter|Line\/|MicroMessenger/i.test(
      ua
    );
  const isSafari = /Safari/i.test(ua);
  return isSafari && !isOtherBrowser;
}

function readDismissed() {
  try {
    const raw = localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    const timestamp = Number(raw);
    if (!Number.isFinite(timestamp)) return false;
    return Date.now() - timestamp < DISMISS_COOLDOWN_MS;
  } catch {
    return false;
  }
}

function readInstalledHint() {
  try {
    return localStorage.getItem(INSTALLED_KEY) === "1";
  } catch {
    return false;
  }
}

// Shared external store so lazily-mounted UI (mobile drawer, footer, banner)
// always shares the single captured beforeinstallprompt event.
const listeners = new Set();
let initialized = false;
let state = {
  deferredPrompt: null,
  isInstalled: false,
  isIOSSafari: false,
  dismissed: false,
  iosGuideOpen: false,
  isOnline: true,
};

function emit() {
  listeners.forEach((listener) => listener());
}

function setState(patch) {
  state = { ...state, ...patch };
  emit();
}

function initListeners() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  state = {
    deferredPrompt: null,
    isInstalled: checkStandalone() || readInstalledHint(),
    isIOSSafari: checkIOSSafari(),
    dismissed: readDismissed(),
    iosGuideOpen: false,
    isOnline: navigator.onLine !== false,
  };

  window.addEventListener("beforeinstallprompt", (event) => {
    // Prevent mini-infobar so install is strictly user-initiated
    event.preventDefault();
    setState({
      deferredPrompt: event,
      isInstalled: false,
    });
    try {
      localStorage.removeItem(INSTALLED_KEY);
    } catch {
      // ignore storage errors
    }
  });

  window.addEventListener("appinstalled", () => {
    try {
      localStorage.setItem(INSTALLED_KEY, "1");
    } catch {
      // ignore storage errors
    }
    setState({
      deferredPrompt: null,
      isInstalled: true,
      iosGuideOpen: false,
    });
  });

  const media = window.matchMedia?.("(display-mode: standalone)");
  const onDisplayModeChange = (e) => {
    if (e.matches) {
      setState({
        isInstalled: true,
        deferredPrompt: null,
        iosGuideOpen: false,
      });
    }
  };
  media?.addEventListener?.("change", onDisplayModeChange);

  window.addEventListener("online", () => setState({ isOnline: true }));
  window.addEventListener("offline", () => setState({ isOnline: false }));
}

function subscribe(listener) {
  initListeners();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  initListeners();
  return state;
}

const SERVER_SNAPSHOT = {
  deferredPrompt: null,
  isInstalled: false,
  isIOSSafari: false,
  dismissed: true,
  iosGuideOpen: false,
  isOnline: true,
};

export function usePWAInstall() {
  const snap = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => SERVER_SNAPSHOT
  );

  // Ensure listeners bind even if browser hydrates quickly
  useEffect(() => {
    initListeners();
  }, []);

  const promptInstall = useCallback(async () => {
    const promptEvent = state.deferredPrompt;
    if (promptEvent) {
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice?.outcome === "accepted") {
          setState({ deferredPrompt: null, isInstalled: true });
          return "accepted";
        }
        setState({ deferredPrompt: null });
        return "dismissed";
      } catch {
        setState({ deferredPrompt: null });
        return "error";
      }
    }

    if (state.isIOSSafari && !state.isInstalled) {
      setState({ iosGuideOpen: true });
      return "ios-guide";
    }

    return "unavailable";
  }, []);

  const dismissBanner = useCallback(() => {
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }
    setState({ dismissed: true });
  }, []);

  const openIOSGuide = useCallback(() => {
    setState({ iosGuideOpen: true });
  }, []);

  const closeIOSGuide = useCallback(() => {
    setState({ iosGuideOpen: false });
  }, []);

  const isInstallable = Boolean(snap.deferredPrompt) && !snap.isInstalled;
  const canShowInstallCTA =
    !snap.isInstalled && (isInstallable || snap.isIOSSafari);
  const shouldShowBanner = canShowInstallCTA && !snap.dismissed;

  return {
    isInstalled: snap.isInstalled,
    isInstallable,
    isIOSSafari: snap.isIOSSafari,
    canShowInstallCTA,
    shouldShowBanner,
    isOnline: snap.isOnline,
    iosGuideOpen: snap.iosGuideOpen,
    promptInstall,
    dismissBanner,
    openIOSGuide,
    closeIOSGuide,
  };
}
