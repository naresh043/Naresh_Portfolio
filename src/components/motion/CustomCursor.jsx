import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

function checkFinePointer() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export default function CustomCursor() {
  const [enabled] = useState(checkFinePointer);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const ringX = useSpring(mouseX, { stiffness: 320, damping: 28, mass: 0.4 });
  const ringY = useSpring(mouseY, { stiffness: 320, damping: 28, mass: 0.4 });

  useEffect(() => {
    if (!enabled) return undefined;

    document.documentElement.classList.add("has-custom-cursor");

    const onMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);

      const target = e.target;
      const interactive = target?.closest?.(
        'a, button, [role="button"], input, textarea, [data-cursor="pointer"]'
      );
      setHovering(Boolean(interactive));
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled, mouseX, mouseY]);

  if (!enabled || !visible) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[9998] overflow-hidden"
      aria-hidden="true"
    >
      {/* Inner crisp dot */}
      <motion.div
        style={{
          x: mouseX,
          y: mouseY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{ scale: hovering ? 0.5 : 1 }}
        className="fixed top-0 left-0 h-2 w-2 rounded-full bg-[#EAE4D5]"
      />

      {/* Outer vermilion halo */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          scale: hovering ? 1.55 : 1,
          borderColor: hovering
            ? "rgba(232, 71, 10, 0.9)"
            : "rgba(232, 71, 10, 0.5)",
          backgroundColor: hovering
            ? "rgba(232, 71, 10, 0.1)"
            : "rgba(232, 71, 10, 0)",
        }}
        transition={{ duration: 0.18 }}
        className="fixed top-0 left-0 h-8 w-8 rounded-full border"
      />
    </div>
  );
}
