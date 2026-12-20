import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const SESSION_KEY = "naresh_portfolio_boot_seen";

/**
 * Non-blocking micro boot ribbon displayed briefly on initial home load only.
 * Never blocks First Contentful Paint / LCP or deep-link visits.
 */
export default function BootPreloader() {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(() => {
    try {
      if (pathname !== "/") return false;
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (reduced) return false;
      return !sessionStorage.getItem(SESSION_KEY);
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (!visible) return undefined;

    const timer = window.setTimeout(() => {
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // ignore storage errors
      }
      setVisible(false);
    }, 650);

    return () => window.clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="no-print pointer-events-none fixed top-[calc(var(--header-h,var(--nav-height))+12px)] left-1/2 z-[60] -translate-x-1/2 border border-[#E8470A]/45 bg-[#0a0a0a]/92 px-4 py-1.5 backdrop-blur-md"
        >
          <div className="flex items-center gap-2.5 font-mono-code text-[10px] tracking-[0.22em] text-[#EAE4D5] uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E8470A]" />
            <span>NARESH.DEV // READY</span>
          </div>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            style={{ transformOrigin: "0% 50%" }}
            className="mt-1 h-[2px] w-full bg-[#E8470A]"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
