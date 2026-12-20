import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  PlusSquare,
  Share,
  Smartphone,
  X,
} from "lucide-react";
import { useModalLock } from "../../hooks/useModalLock";

const STEPS = [
  {
    step: "01",
    icon: Share,
    title: "Open the Share menu",
    description: "Tap the Share icon in Safari's bottom toolbar.",
  },
  {
    step: "02",
    icon: PlusSquare,
    title: "Select Add to Home Screen",
    description: "Scroll down the share sheet and tap Add to Home Screen.",
  },
  {
    step: "03",
    icon: CheckCircle2,
    title: "Confirm Add",
    description: "Tap Add in the top-right corner to launch NARESH.DEV as an app.",
  },
];

export default function IOSInstallGuide({ open, onClose }) {
  const closeBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  useModalLock(open);

  useEffect(() => {
    if (!open) return undefined;
    previousFocusRef.current = document.activeElement;
    window.setTimeout(() => closeBtnRef.current?.focus(), 20);

    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (
        previousFocusRef.current &&
        typeof previousFocusRef.current.focus === "function"
      ) {
        previousFocusRef.current.focus();
      }
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[9995] flex items-end justify-center bg-black/85 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] backdrop-blur-md sm:items-center sm:p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            data-lenis-prevent
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[88dvh] w-full max-w-md overflow-y-auto border border-[#E8470A]/45 bg-[#111111] p-5 shadow-[0_24px_72px_rgba(0,0,0,0.85)] sm:p-6"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <img
                  src="/icons/apple-touch-icon.png"
                  alt="NARESH.DEV app icon"
                  width={44}
                  height={44}
                  className="h-11 w-11 shrink-0 rounded-xl border border-white/15"
                />
                <div>
                  <p className="font-mono-code text-[10px] tracking-[0.22em] text-[#E8470A] uppercase">
                    iOS Safari Guide
                  </p>
                  <h2
                    id="ios-install-title"
                    className="font-display mt-0.5 text-2xl font-black text-[#EAE4D5]"
                  >
                    Install NARESH.DEV on your iPhone.
                  </h2>
                </div>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close iOS install instructions"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-white/15 bg-white/[0.03] text-[#EAE4D5] transition hover:border-[#E8470A] hover:text-white focus-visible:outline-2 focus-visible:outline-[#E8470A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#EAE4D5]/65 sm:text-sm">
              Safari does not show an automatic install popup. Add NARESH.DEV
              manually in three quick steps to open it full-screen from your
              Home Screen:
            </p>

            {/* Step list */}
            <ol className="mt-5 space-y-3">
              {STEPS.map(({ step, icon: Icon, title, description }) => (
                <li
                  key={step}
                  className="flex items-start gap-3 border border-white/10 bg-white/[0.02] p-3.5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#E8470A]/40 bg-[#E8470A]/12 text-[#E8470A]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-mono-code text-[10px] tracking-[0.18em] text-[#E8470A] uppercase">
                      Step {step}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#EAE4D5]">
                      {title}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#EAE4D5]/60">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            {/* Visual Safari Toolbar Hint */}
            <div
              aria-hidden="true"
              className="mt-4 flex items-center justify-around rounded-lg border border-white/10 bg-black/60 px-4 py-2.5 text-[#EAE4D5]/40"
            >
              <span className="h-1.5 w-6 rounded-full bg-white/15" />
              <div className="flex items-center gap-1.5 rounded border border-[#E8470A]/60 bg-[#E8470A]/15 px-3 py-1 text-[#E8470A]">
                <Share className="h-4 w-4" />
                <span className="font-mono-code text-[10px] uppercase">
                  Share
                </span>
              </div>
              <span className="h-1.5 w-6 rounded-full bg-white/15" />
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 font-mono-code text-[10px] text-[#EAE4D5]/50 uppercase">
                <Smartphone className="h-3.5 w-3.5 text-[#E8470A]" />
                Standalone Mode
              </span>
              <button
                type="button"
                onClick={onClose}
                className="font-mono-code inline-flex min-h-[44px] items-center justify-center bg-[#c83a06] px-5 py-2.5 text-xs font-semibold tracking-[0.16em] text-white uppercase transition hover:bg-[#a83004] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8470A]"
              >
                Got It
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
