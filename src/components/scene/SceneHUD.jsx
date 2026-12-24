import { useEffect, useState } from "react";
import { useLenis } from "../../context/LenisContext";
import { STOP_IDS, STOP_LABELS } from "./sceneConstants";
import { scrollStore } from "./ScrollStore";

/**
 * Minimal architectural chapter rail on desktop right margin.
 * Updates via lightweight 180ms poll of the mutable scrollStore — never on every frame.
 */
export default function SceneHUD() {
  const { scrollTo } = useLenis();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (scrollStore.activeStop !== active) {
        setActive(scrollStore.activeStop);
      }
    }, 180);
    return () => window.clearInterval(id);
  }, [active]);

  const jumpToStop = (idx) => {
    const targetId = STOP_IDS[idx];
    if (targetId) {
      scrollTo(`#${targetId}`, { offset: -64 });
    }
  };

  return (
    <nav
      aria-label="Scene chapter navigation"
      className="no-print fixed top-1/2 right-2.5 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex"
    >
      {STOP_LABELS.map((stop, idx) => {
        const isCurrent = active === idx;
        return (
          <button
            key={stop.index}
            type="button"
            onClick={() => jumpToStop(idx)}
            aria-label={`Jump to chapter ${stop.index}: ${stop.label}`}
            aria-current={isCurrent ? "location" : undefined}
            className="group relative flex items-center gap-1.5 py-0.5 text-right"
          >
            <span className="font-mono-code pointer-events-none absolute right-12 rounded border border-white/15 bg-[#0a0a0a]/95 px-2 py-0.5 text-[9px] tracking-[0.18em] whitespace-nowrap text-[#EAE4D5] uppercase opacity-0 transition group-hover:opacity-100">
              {stop.index} • {stop.label}
            </span>
            <span
              className={`font-mono-code text-[9px] transition ${
                isCurrent ? "font-semibold text-[#E8470A]" : "text-[#EAE4D5]/38 group-hover:text-[#EAE4D5]"
              }`}
            >
              {stop.index}
            </span>
            <span
              className={`h-[2px] transition-all ${
                isCurrent
                  ? "w-5 bg-[#E8470A] shadow-[0_0_10px_rgba(232,71,10,0.85)]"
                  : "w-2 bg-white/25 group-hover:w-4 group-hover:bg-white/65"
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
}
