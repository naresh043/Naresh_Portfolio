import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";

/**
 * Lightweight GPU-composited reveal (opacity + translate + subtle scale, no blur filter repaints).
 */
export function ScrollReveal({
  children,
  className = "",
  delay = 0,
  direction = "up",
}) {
  const offset =
    direction === "up"
      ? { y: 24, x: 0 }
      : direction === "down"
        ? { y: -24, x: 0 }
        : direction === "left"
          ? { x: 24, y: 0 }
          : { x: -24, y: 0 };

  return (
    <motion.div
      initial={{
        opacity: 0,
        scale: 0.98,
        ...offset,
      }}
      whileInView={{
        opacity: 1,
        scale: 1,
        x: 0,
        y: 0,
      }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.5,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Continuous scroll-driven depth stage: rises, un-tilts, and zooms into focus
 * smoothly across touch screens and desktop wheel/Lenis scrolling.
 */
export function ScrollScaleStage({
  children,
  className = "",
  yRange = 36,
  minScale = 0.94,
}) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 24,
    mass: 0.25,
  });

  const y = useTransform(
    smooth,
    [0, 0.35, 0.75, 1],
    [yRange, 0, 0, -yRange * 0.5]
  );
  const scale = useTransform(
    smooth,
    [0, 0.28, 0.75, 1],
    [minScale, 1, 1, 0.975]
  );
  const opacity = useTransform(smooth, [0, 0.16, 0.88, 1], [0.5, 1, 1, 0.72]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div style={{ y, scale, opacity }} className="h-full w-full">
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-scrubbed parallax container for showcase cards.
 */
export function ScrollParallaxCard({ children, className = "", range = 26 }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 22,
    mass: 0.2,
  });

  const y = useTransform(smoothProgress, [0, 1], [range, -range]);
  const scale = useTransform(
    smoothProgress,
    [0, 0.35, 0.65, 1],
    [0.95, 1, 1, 0.97]
  );

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div style={{ y, scale }} className="flex h-full w-full">
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Parallax image wrapper that keeps smooth zoom-out motion inside cards.
 */
export function ScrollParallaxImage({
  src,
  alt,
  className = "",
  loading = "lazy",
  onError,
}) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.14, 1.04, 1.1]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        onError={onError}
        style={{ y, scale }}
        className="h-full w-full object-cover will-change-transform"
      />
    </div>
  );
}

/**
 * Interactive cursor-spotlight panel on desktop and crisp tap-elevation on touch devices.
 */
export function SpotlightCard({
  children,
  className = "",
  accent = "#E8470A",
}) {
  const cardRef = useRef(null);
  const glowRef = useRef(null);

  const handlePointerMove = (e) => {
    if (e.pointerType !== "mouse" || !cardRef.current || !glowRef.current) {
      return;
    }
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    glowRef.current.style.opacity = "1";
    glowRef.current.style.background = `radial-gradient(420px circle at ${x}% ${y}%, ${accent}1F, transparent 65%)`;
  };

  const handlePointerLeave = () => {
    if (glowRef.current) {
      glowRef.current.style.opacity = "0";
    }
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      whileTap={{ scale: 0.988 }}
      transition={{ duration: 0.18 }}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
