/**
 * Pure CSS architectural fallback rendered when WebGL is unavailable, context is lost,
 * reduced motion is enabled, or a device requests save-data / low-power rendering.
 */
export default function StaticStageFallback({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0a0a0a] ${className}`}
    >
      {/* Architectural perspective grid */}
      <div
        className="absolute inset-x-0 bottom-[-20%] h-[70%] opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(234,228,213,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(234,228,213,0.09) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          transform: "perspective(520px) rotateX(68deg)",
          transformOrigin: "center bottom",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 80%, #000 10%, transparent 78%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 70% at 50% 80%, #000 10%, transparent 78%)",
        }}
      />

      {/* Ambient studio vermilion & indigo falloff */}
      <div
        className="absolute -top-24 right-[-10%] h-[520px] w-[520px] rounded-full opacity-25"
        style={{
          background:
            "radial-gradient(circle, rgba(232,71,10,0.55) 0%, rgba(232,71,10,0) 70%)",
        }}
      />
      <div
        className="absolute bottom-[-120px] left-[-10%] h-[460px] w-[460px] rounded-full opacity-20"
        style={{
          background:
            "radial-gradient(circle, rgba(99,102,241,0.45) 0%, rgba(99,102,241,0) 70%)",
        }}
      />

      {/* Precision aperture hairline ring */}
      <div className="absolute top-[22%] right-[8%] hidden h-[420px] w-[420px] rounded-full border border-white/[0.06] lg:block" />
      <div className="absolute top-[26%] right-[11%] hidden h-[340px] w-[340px] rounded-full border border-dashed border-[#E8470A]/25 lg:block" />

      {/* Subtle studio vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, transparent 35%, rgba(0,0,0,0.72) 100%)",
        }}
      />
    </div>
  );
}
