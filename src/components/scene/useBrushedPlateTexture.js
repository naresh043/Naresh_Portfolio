import { useEffect, useMemo } from "react";
import * as THREE from "three";

/**
 * Procedural brushed-metal / circuit-grid albedo + roughness texture (0 KB download).
 * Gives dark architectural plates authentic specular catch and micro-machined detail.
 */
export function useBrushedPlateTexture() {
  const texture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#3a4150";
    ctx.fillRect(0, 0, 512, 512);

    // Subtle horizontal brushed-titanium grain
    for (let y = 0; y < 512; y += 2) {
      const shade = 52 + Math.sin(y * 0.7) * 6 + ((y * 37) % 10);
      ctx.fillStyle = `rgb(${shade}, ${shade + 6}, ${shade + 14})`;
      ctx.fillRect(0, y, 512, 1);
    }

    // Crisp etched architectural drafting grid
    ctx.strokeStyle = "rgba(234, 228, 213, 0.22)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 512; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    // Outer recessed technical border
    ctx.strokeStyle = "rgba(234, 228, 213, 0.25)";
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, 484, 484);

    // Subtle corner datum ticks
    ctx.strokeStyle = "rgba(232, 71, 10, 0.55)";
    ctx.lineWidth = 2;
    const ticks = [
      [14, 42, 14, 14, 42, 14],
      [470, 14, 498, 14, 498, 42],
      [14, 470, 14, 498, 42, 498],
      [470, 498, 498, 498, 498, 470],
    ];
    ticks.forEach(([x1, y1, x2, y2, x3, y3]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.stroke();
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return texture;
}
