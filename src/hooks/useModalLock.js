import { useEffect } from "react";
import { useLenis } from "../context/LenisContext";

/**
 * Locks background body scroll and pauses Lenis while a modal or lightbox is open.
 */
export function useModalLock(isOpen) {
  const { stop, start } = useLenis();

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    stop();

    return () => {
      document.body.style.overflow = prevOverflow;
      start();
    };
  }, [isOpen, stop, start]);
}
