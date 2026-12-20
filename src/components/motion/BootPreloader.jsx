import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ScrambleText from "./ScrambleText";

const SESSION_KEY = "naresh_portfolio_boot_seen";

export default function BootPreloader() {
  const [visible, setVisible] = useState(() => {
    try {
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (reduced) return false;
      return !sessionStorage.getItem(SESSION_KEY);
    } catch {
      return false;
    }
  });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) return undefined;

    const duration = 900;
    const start = performance.now();
    let frameId;

    const step = (now) => {
      const pct = Math.min(Math.round(((now - start) / duration) * 100), 100);
      setProgress(pct);
      if (pct < 100) {
        frameId = requestAnimationFrame(step);
      } else {
        window.setTimeout(() => {
          try {
            sessionStorage.setItem(SESSION_KEY, "1");
          } catch {
            // ignore storage errors
          }
          setVisible(false);
        }, 180);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [visible]);

  const dismiss = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // ignore
    }
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: "-4%" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[10000] flex flex-col justify-between bg-[#0a0a0a] pt-[calc(1.5rem+env(safe-area-inset-top,0px))] pr-[max(1.5rem,env(safe-area-inset-right,0px))] pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] pl-[max(1.5rem,env(safe-area-inset-left,0px))] sm:p-10"
        >
          {/* Top row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-mono-code text-xs tracking-[0.22em] text-[#EAE4D5] uppercase">
              <span className="h-2 w-2 rounded-full bg-[#E8470A]" />
              NARESH.DEV
            </div>
            <button
              type="button"
              onClick={dismiss}
              className="font-mono-code inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-white/15 px-3 py-1.5 text-[11px] tracking-[0.18em] text-[#EAE4D5]/70 uppercase transition hover:border-[#E8470A] hover:text-white"
            >
              Skip
            </button>
          </div>

          {/* Center statement */}
          <div className="text-center">
            <p className="font-mono-code text-[11px] tracking-[0.28em] text-[#E8470A] uppercase">
              INITIALIZING PORTFOLIO SYSTEM
            </p>
            <p className="font-display mt-3 text-4xl font-black text-[#EAE4D5] sm:text-6xl">
              <ScrambleText text="MERN • MOTION • SCALE" duration={700} />
            </p>
          </div>

          {/* Bottom progress bar */}
          <div className="flex items-end justify-between gap-6">
            <div className="flex-1">
              <div className="mb-2 flex items-center justify-between font-mono-code text-[11px] tracking-[0.22em] text-[#EAE4D5]/60 uppercase">
                <span>Loading Modules</span>
                <span>{String(progress).padStart(3, "0")}%</span>
              </div>
              <div className="h-[2px] w-full overflow-hidden bg-white/10">
                <div
                  className="h-full bg-[#E8470A] transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
