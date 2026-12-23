import { useState } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import {
  FaReact,
  FaGitAlt,
  FaNodeJs,
  FaHtml5,
  FaCss3Alt,
} from "react-icons/fa";
import {
  SiMongodb,
  SiExpress,
  SiRedux,
  SiJavascript,
  SiPostman,
  SiBootstrap,
  SiTailwindcss,
} from "react-icons/si";
import "./CurvedLoop.css";

const techIcons = [
  { Icon: FaHtml5, color: "#e34f26", label: "HTML5" },
  { Icon: FaCss3Alt, color: "#1572b6", label: "CSS3" },
  { Icon: SiBootstrap, color: "#7952b3", label: "Bootstrap" },
  { Icon: SiTailwindcss, color: "#38bdf8", label: "Tailwind CSS" },
  { Icon: SiJavascript, color: "#f7df1e", label: "JavaScript" },
  { Icon: FaReact, color: "#61dafb", label: "React" },
  { Icon: SiRedux, color: "#764abc", label: "Redux Toolkit" },
  { Icon: FaNodeJs, color: "#3c873a", label: "Node.js" },
  { Icon: SiExpress, color: "#ffffff", label: "Express.js" },
  { Icon: SiMongodb, color: "#4db33d", label: "MongoDB" },
  { Icon: FaGitAlt, color: "#f1502f", label: "Git" },
  { Icon: SiPostman, color: "#ff6c37", label: "Postman" },
];

export default function CurvedIconLoop() {
  const orbitRotation = useMotionValue(0);
  const [paused, setPaused] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useAnimationFrame((_time, delta) => {
    if (paused || shouldReduceMotion) return;
    orbitRotation.set((orbitRotation.get() + (delta / 32000) * 360) % 360);
  });

  return (
    <div className="icon-orbit-wrapper" aria-hidden="true">
      <motion.div
        className="icon-orbit"
        style={{ rotate: orbitRotation }}
        onHoverStart={() => setPaused(true)}
        onHoverEnd={() => setPaused(false)}
      >
        {techIcons.map(({ Icon, color, label }, i) => {
          const baseAngle = (360 / techIcons.length) * i;
          return (
            <OrbitIcon
              key={label}
              Icon={Icon}
              color={color}
              label={label}
              index={i}
              total={techIcons.length}
              orbitRotation={orbitRotation}
              baseAngle={baseAngle}
            />
          );
        })}
      </motion.div>
    </div>
  );
}

function OrbitIcon({
  Icon,
  color,
  label,
  index,
  total,
  orbitRotation,
  baseAngle,
}) {
  const iconRotation = useTransform(orbitRotation, (v) => -(v + baseAngle));

  return (
    <div
      className="orbit-icon"
      style={{ "--i": index, "--total": total }}
      title={label}
    >
      <motion.div className="orbit-icon-face" style={{ rotate: iconRotation }}>
        <Icon className="h-4 w-4 sm:h-5 sm:w-5" color={color} />
      </motion.div>
    </div>
  );
}
