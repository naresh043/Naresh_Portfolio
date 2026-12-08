import { useEffect, useState } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*";

export default function ScrambleText({
  text = "",
  className = "",
  duration = 650,
  delay = 0,
}) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      return undefined;
    }

    let frameId;
    let timeoutId;

    const startScramble = () => {
      const start = performance.now();
      const length = text.length;

      const tick = (now) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const revealedCount = Math.floor(progress * length);

        let next = "";
        for (let i = 0; i < length; i++) {
          const ch = text[i];
          if (ch === " ") {
            next += " ";
          } else if (i < revealedCount || progress >= 1) {
            next += ch;
          } else {
            next += CHARS[Math.floor(Math.random() * CHARS.length)];
          }
        }
        setDisplay(next);

        if (progress < 1) {
          frameId = requestAnimationFrame(tick);
        }
      };

      frameId = requestAnimationFrame(tick);
    };

    if (delay > 0) {
      timeoutId = window.setTimeout(startScramble, delay);
    } else {
      startScramble();
    }

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [text, duration, delay]);

  return <span className={className}>{display}</span>;
}
