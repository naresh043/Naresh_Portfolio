import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";

/**
 * Scroll-driven reveal & subtle scale elevation tuned for both mobile and desktop.
 */
export function ScrollReveal({
  children,
  className = "",
  delay = 0,
  direction = "up",
}) {
  const offset =
    direction === "left"
      ? { x: -24, y: 0 }
      : direction === "right"
        ? { x: 24, y: 0 }
        : { x: 0, y: 32 };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97, ...offset }}
      whileInView={{ opacity: 1, scale: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Continuous scroll-scrubbed parallax container that responds smoothly
 * as the element travels across the viewport on both mobile and desktop.
 */
export function ScrollParallaxCard({ children, className = "", range = 22 }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
    restDelta: 0.001,
  });

  const y = useTransform(smoothProgress, [0, 1], [range, -range]);
  const scale = useTransform(smoothProgress, [0, 0.5, 1], [0.97, 1, 0.985]);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <motion.div style={{ y, scale }} className="flex h-full w-full">
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Continuous parallax wrapper specifically for images inside overflow-hidden frames.
 */
export function ScrollParallaxImage({
  src,
  alt,
  className = "",
  loading = "lazy",
}) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  return (
    <div ref={ref} className="h-full w-full overflow-hidden">
      <motion.img
        style={{ y, scale: 1.12 }}
        src={src}
        alt={alt}
        loading={loading}
        className={`h-full w-full object-cover ${className}`}
      />
    </div>
  );
}
