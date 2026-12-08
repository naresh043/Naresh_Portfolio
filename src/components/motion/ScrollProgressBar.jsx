import { motion, useScroll, useSpring } from "framer-motion";

export default function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="no-print fixed top-0 right-0 left-0 z-[60] h-[2px] bg-gradient-to-r from-[#E8470A] via-[#ff6b35] to-[#EAE4D5]"
    />
  );
}
