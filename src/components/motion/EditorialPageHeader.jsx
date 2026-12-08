import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";

export default function EditorialPageHeader({
  eyebrow,
  title,
  accentWord,
  subtitle,
  watermark = "01",
  rightSlot = null,
}) {
  const headerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: headerRef,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
  });

  const watermarkX = useTransform(smoothProgress, [0, 1], [0, -64]);
  const watermarkOpacity = useTransform(smoothProgress, [0, 1], [0.9, 0.18]);
  const titleY = useTransform(smoothProgress, [0, 1], [0, 22]);

  return (
    <div
      ref={headerRef}
      className="relative overflow-hidden border-b border-white/10 pb-8"
    >
      <motion.div
        aria-hidden="true"
        style={{ x: watermarkX, opacity: watermarkOpacity }}
        className="font-display text-outline-watermark pointer-events-none absolute -top-2 right-0 text-[5rem] font-black select-none sm:-top-4 sm:text-[9.5rem]"
      >
        {watermark}
      </motion.div>

      <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <motion.div style={{ y: titleY }}>
          <p className="font-mono-code text-[11px] tracking-[0.26em] text-[#E8470A] uppercase">
            {eyebrow}
          </p>
          <h1 className="font-display mt-2 text-4xl font-black text-[#EAE4D5] sm:text-6xl">
            {title}{" "}
            {accentWord && (
              <span className="text-[#E8470A]">{accentWord}</span>
            )}
          </h1>
          {subtitle && (
            <p className="mt-2 max-w-2xl text-sm text-[#EAE4D5]/65 sm:text-base">
              {subtitle}
            </p>
          )}
        </motion.div>

        {rightSlot && <div className="relative z-10">{rightSlot}</div>}
      </div>
    </div>
  );
}
