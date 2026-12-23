import { LayoutTemplate } from "lucide-react";

export default function ProjectPlaceholder({
  title = "Project Preview",
  order = "00",
  badge = "Preview Pending",
  className = "",
}) {
  return (
    <div
      className={`dot-grid-bg relative flex h-full w-full flex-col justify-between overflow-hidden border border-white/10 bg-[#101010] p-5 ${className}`}
    >
      {/* Corner reticles */}
      <span className="pointer-events-none absolute top-2.5 left-2.5 h-3 w-3 border-t border-l border-[#E8470A]/70" />
      <span className="pointer-events-none absolute top-2.5 right-2.5 h-3 w-3 border-t border-r border-[#E8470A]/70" />
      <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-3 w-3 border-b border-l border-[#E8470A]/70" />
      <span className="pointer-events-none absolute right-2.5 bottom-2.5 h-3 w-3 border-r border-b border-[#E8470A]/70" />

      <div className="flex items-center justify-between font-mono-code text-[10px] tracking-[0.2em] text-[#EAE4D5]/70 uppercase">
        <span>
          {order} {"//"} WIREFRAME PREVIEW
        </span>
        <span className="rounded border border-[#E8470A]/40 bg-[#E8470A]/10 px-2 py-0.5 text-[#E8470A]">
          {badge}
        </span>
      </div>

      <div className="my-auto flex flex-col items-center justify-center py-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-[#E8470A]">
          <LayoutTemplate className="h-6 w-6" />
        </div>
        <p className="font-display mt-3 text-xl font-bold tracking-tight text-[#EAE4D5]">
          {title}
        </p>
        <p className="font-mono-code mt-1 text-[11px] text-[#EAE4D5]/65">
          Wireframe preview slot • Screenshot coming soon
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-white/10 pt-2.5 font-mono-code text-[10px] text-[#EAE4D5]/60">
        <span>NARESH.DEV ARCHIVE</span>
        <span>16:10 ASPECT</span>
      </div>
    </div>
  );
}
