import { AnimatePresence, motion } from "framer-motion";
import { Download, Smartphone, X } from "lucide-react";
import { toast } from "sonner";
import { usePWAInstall } from "../../hooks/usePWAInstall";
import IOSInstallGuide from "./IOSInstallGuide";

export default function InstallPrompt() {
  const {
    shouldShowBanner,
    isIOSSafari,
    isInstallable,
    iosGuideOpen,
    promptInstall,
    dismissBanner,
    closeIOSGuide,
  } = usePWAInstall();

  const handleInstall = async () => {
    const result = await promptInstall();
    if (result === "accepted") {
      toast.success("NARESH.DEV installed to your device!");
    } else if (result === "dismissed") {
      dismissBanner();
    }
  };

  return (
    <>
      <AnimatePresence>
        {shouldShowBanner && (
          <motion.aside
            role="region"
            aria-label="Install NARESH.DEV application"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="no-print fixed right-3 bottom-[calc(0.875rem+env(safe-area-inset-bottom,0px))] left-3 z-40 mx-auto max-w-md border border-[#E8470A]/45 bg-[#111111]/96 p-3.5 shadow-[0_18px_48px_rgba(0,0,0,0.85)] backdrop-blur-xl sm:right-auto sm:bottom-6 sm:left-6 sm:mx-0 sm:w-[340px]"
          >
            <div className="flex items-start gap-3">
              <img
                src="/icons/pwa-192x192.png"
                alt="NARESH.DEV icon"
                width={42}
                height={42}
                className="h-10 w-10 shrink-0 rounded-lg border border-white/15"
              />

              <div className="min-w-0 flex-1">
                <p className="font-mono-code text-[10px] font-semibold tracking-[0.2em] text-[#E8470A] uppercase">
                  {isIOSSafari && !isInstallable ? "Add to Home Screen" : "Install App"}
                </p>
                <p className="mt-0.5 text-xs leading-snug text-[#EAE4D5]/80">
                  Open <strong className="text-[#EAE4D5]">NARESH.DEV</strong>{" "}
                  full-screen with offline portfolio access.
                </p>

                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleInstall}
                    className="font-mono-code inline-flex min-h-[44px] items-center gap-1.5 bg-[#c83a06] px-3.5 py-2 text-[11px] font-semibold tracking-[0.14em] text-white uppercase transition hover:bg-[#a83004] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8470A]"
                  >
                    {isIOSSafari && !isInstallable ? (
                      <>
                        <Smartphone className="h-3.5 w-3.5" />
                        How to Install
                      </>
                    ) : (
                      <>
                        <Download className="h-3.5 w-3.5" />
                        Install
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={dismissBanner}
                    className="font-mono-code inline-flex min-h-[44px] items-center border border-white/15 bg-white/[0.03] px-3 py-2 text-[11px] tracking-[0.12em] text-[#EAE4D5]/75 uppercase transition hover:border-white/35 hover:text-white"
                  >
                    Not Now
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={dismissBanner}
                aria-label="Dismiss install prompt"
                className="-mt-1 -mr-1 inline-flex h-11 w-11 shrink-0 items-center justify-center text-[#EAE4D5]/65 transition hover:text-white focus-visible:outline-2 focus-visible:outline-[#E8470A] sm:h-9 sm:w-9"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <IOSInstallGuide open={iosGuideOpen} onClose={closeIOSGuide} />
    </>
  );
}
