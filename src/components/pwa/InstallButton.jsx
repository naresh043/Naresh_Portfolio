import { Download, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { usePWAInstall } from "../../hooks/usePWAInstall";

export default function InstallButton({
  variant = "footer",
  className = "",
  onAction,
}) {
  const { canShowInstallCTA, isIOSSafari, isInstallable, promptInstall } =
    usePWAInstall();

  if (!canShowInstallCTA) return null;

  const handleClick = async () => {
    onAction?.();
    const result = await promptInstall();
    if (result === "accepted") {
      toast.success("NARESH.DEV installed to your device!");
    } else if (result === "dismissed") {
      toast.info("Installation cancelled — you can install anytime from here.");
    }
  };

  if (variant === "drawer") {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={`font-mono-code flex min-h-[48px] w-full items-center justify-between border border-[#E8470A]/60 bg-[#E8470A]/12 px-4 py-3 text-left text-xs font-semibold tracking-[0.16em] text-[#EAE4D5] uppercase transition hover:bg-[#E8470A] hover:text-white active:scale-[0.99] ${className}`}
      >
        <span className="inline-flex items-center gap-2.5">
          {isIOSSafari && !isInstallable ? (
            <Smartphone className="h-4 w-4 shrink-0 text-[#E8470A]" />
          ) : (
            <Download className="h-4 w-4 shrink-0 text-[#E8470A]" />
          )}
          <span>Install App</span>
        </span>
        <span className="text-[10px] text-[#EAE4D5]/70">
          {isIOSSafari && !isInstallable ? "iOS Guide" : "PWA"}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`font-mono-code inline-flex min-h-[40px] items-center gap-1.5 rounded border border-[#E8470A]/45 bg-[#E8470A]/10 px-3 py-2 text-[11px] font-medium tracking-wider text-[#EAE4D5] uppercase transition hover:bg-[#E8470A] hover:text-white sm:min-h-0 sm:py-1.5 ${className}`}
    >
      {isIOSSafari && !isInstallable ? (
        <Smartphone className="h-3.5 w-3.5" />
      ) : (
        <Download className="h-3.5 w-3.5" />
      )}
      <span>Install App</span>
    </button>
  );
}
