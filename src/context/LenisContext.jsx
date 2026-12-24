import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { useLocation } from "react-router-dom";
import Lenis from "lenis";
import { updateScrollState } from "../components/scene/ScrollStore";

const LenisContext = createContext({
  scrollTo: () => {},
  stop: () => {},
  start: () => {},
  resize: () => {},
});

export function LenisProvider({
  enabled = true,
  paused = false,
  children,
}) {
  const lenisRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (!enabled) return undefined;

    const syncNativeScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      updateScrollState(scrollY, maxScroll, 0);
    };

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      syncNativeScroll();
      window.addEventListener("scroll", syncNativeScroll, { passive: true });
      window.addEventListener("resize", syncNativeScroll, { passive: true });
      return () => {
        window.removeEventListener("scroll", syncNativeScroll);
        window.removeEventListener("resize", syncNativeScroll);
      };
    }

    const instance = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      // Keep native touch scrolling on mobile & standalone PWAs so momentum,
      // nested scroll areas, and rubber-banding never feel hijacked.
      syncTouch: false,
      wheelMultiplier: 0.95,
      autoResize: true,
    });

    lenisRef.current = instance;

    instance.on("scroll", (e) => {
      const maxScroll = Math.max(
        e.limit || document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      updateScrollState(e.scroll ?? window.scrollY, maxScroll, e.velocity ?? 0);
    });

    const ro = new ResizeObserver(() => {
      instance.resize();
      syncNativeScroll();
    });
    ro.observe(document.body);

    const handleResize = () => {
      instance.resize();
      syncNativeScroll();
    };
    const handleOrientation = () => {
      window.setTimeout(() => {
        instance.resize();
        syncNativeScroll();
      }, 180);
    };

    syncNativeScroll();
    window.addEventListener("orientationchange", handleOrientation);
    window.visualViewport?.addEventListener?.("resize", handleResize);

    let rafId;
    const raf = (time) => {
      instance.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("orientationchange", handleOrientation);
      window.visualViewport?.removeEventListener?.("resize", handleResize);
      instance.destroy();
      lenisRef.current = null;
    };
  }, [enabled]);

  useEffect(() => {
    const instance = lenisRef.current;
    if (!instance) return;
    if (paused) instance.stop();
    else instance.start();
  }, [paused]);

  useEffect(() => {
    const instance = lenisRef.current;
    if (instance) {
      instance.scrollTo(0, { immediate: true });
      window.setTimeout(() => instance.resize(), 120);
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [pathname]);

  const scrollTo = useCallback((target, options = {}) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, options);
    } else if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "smooth" });
    }
  }, []);

  const stop = useCallback(() => lenisRef.current?.stop(), []);
  const start = useCallback(() => lenisRef.current?.start(), []);
  const resize = useCallback(() => lenisRef.current?.resize(), []);

  const value = useMemo(
    () => ({ scrollTo, stop, start, resize }),
    [scrollTo, stop, start, resize]
  );

  return (
    <LenisContext.Provider value={value}>{children}</LenisContext.Provider>
  );
}

export function useLenis() {
  return useContext(LenisContext);
}
