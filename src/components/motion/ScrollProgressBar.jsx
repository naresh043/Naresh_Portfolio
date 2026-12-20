import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
} from "framer-motion";
import { ArrowUp } from "lucide-react";
import { useLenis } from "../../context/LenisContext";
import { usePWAInstall } from "../../hooks/usePWAInstall";

export default function ScrollProgressBar() {
  const { scrollYProgress, scrollY } = useScroll();
  const { scrollTo } = useLenis();
  const { shouldShowBanner } = usePWAInstall();
  const [percent, setPercent] = useState(0);
  const [showTop, setShowTop] = useState(false);
  const percentRef = useRef(0);
  const showTopRef = useRef(false);

  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = Math.min(100, Math.max(0, Math.round(v * 20) * 5));
    if (percentRef.current !== next) {
      percentRef.current = next;
      setPercent(next);
    }
  });

  useMotionValueEvent(scrollY, "change", (y) => {
    const next = y > 240;
    if (showTopRef.current !== next) {
      showTopRef.current = next;
      setShowTop(next);
    }
  });

  return (
    <>
      <motion.div
        aria-hidden="true"
        style={{ scaleX, transformOrigin: "0% 50%" }}
        className="no-print fixed top-0 right-0 left-0 z-[60] h-[2px] bg-gradient-to-r from-[#E8470A] via-[#ff6b35] to-[#EAE4D5] shadow-[0_0_12px_rgba(232,71,10,0.8)]"
      />

      {/* Responsive Scroll Progress + Back-to-Top HUD */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 16, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.9 }}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => scrollTo(0)}
            aria-label="Scroll back to top"
            className={`no-print font-mono-code fixed right-[max(1rem,env(safe-area-inset-right,0px))] z-40 inline-flex min-h-[44px] items-center gap-2 border border-[#E8470A]/50 bg-[#0a0a0a]/92 px-3 py-2 text-[10px] font-semibold tracking-[0.16em] text-[#EAE4D5] uppercase shadow-[0_10px_30px_rgba(0,0,0,0.65)] backdrop-blur-md transition hover:border-[#E8470A] hover:text-white sm:right-6 sm:bottom-6 ${
              shouldShowBanner
                ? "bottom-[calc(9.25rem+env(safe-area-inset-bottom,0px))]"
                : "bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))]"
            }`}
          >
            <span className="text-[#E8470A]">
              {String(percent).padStart(2, "0")}%
            </span>
            <ArrowUp className="h-3.5 w-3.5 text-[#E8470A]" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
