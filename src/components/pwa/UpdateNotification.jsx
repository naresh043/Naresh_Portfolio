import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { RefreshCw, X } from "lucide-react";
import { toast } from "sonner";
import { useRegisterSW } from "virtual:pwa-register/react";

const OFFLINE_TOAST_KEY = "naresh_pwa_offline_ready_seen";

export default function UpdateNotification() {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith("/admin");
  const isContactRoute = pathname.startsWith("/contact");
  const [updating, setUpdating] = useState(false);
  const [registration, setRegistration] = useState(null);

  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, reg) {
      if (reg) {
        setRegistration(reg);
      }
    },
    onRegisterError(error) {
      if (import.meta.env.DEV) {
        console.error("SW registration error:", error);
      }
    },
  });

  useEffect(() => {
    if (!registration) return undefined;

    // Check for deployed updates hourly and whenever connectivity returns
    const intervalId = window.setInterval(() => {
      if (navigator.onLine) {
        registration.update().catch(() => {
          // non-blocking update check
        });
      }
    }, 60 * 60 * 1000);

    const onOnline = () => {
      registration.update().catch(() => {
        // non-blocking update check
      });
    };

    window.addEventListener("online", onOnline);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("online", onOnline);
    };
  }, [registration]);

  useEffect(() => {
    if (!offlineReady) return;
    try {
      if (!sessionStorage.getItem(OFFLINE_TOAST_KEY)) {
        sessionStorage.setItem(OFFLINE_TOAST_KEY, "1");
        toast.success("NARESH.DEV is ready for offline browsing.");
      }
    } catch {
      // ignore storage errors
    }
    setOfflineReady(false);
  }, [offlineReady, setOfflineReady]);

  const handleUpdate = async () => {
    setUpdating(true);
    try {
      await updateServiceWorker(true);
    } catch {
      setUpdating(false);
      window.location.reload();
    }
  };

  return (
    <AnimatePresence>
      {needRefresh && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-labelledby="pwa-update-title"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.24 }}
          className="no-print fixed top-[calc(var(--header-h,60px)+0.75rem)] right-3 left-3 z-[9990] mx-auto max-w-md border border-[#E8470A]/60 bg-[#111111]/98 p-4 shadow-[0_18px_48px_rgba(0,0,0,0.88)] backdrop-blur-xl sm:right-6 sm:left-auto sm:mx-0 sm:w-[360px]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p
                id="pwa-update-title"
                className="font-mono-code text-[10px] font-semibold tracking-[0.2em] text-[#E8470A] uppercase"
              >
                Update Available
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#EAE4D5]/80">
                A newer version of NARESH.DEV is ready.
                {isAdminRoute || isContactRoute
                  ? " Save any active form edits before updating."
                  : " Refresh when you are ready to apply it."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setNeedRefresh(false)}
              aria-label="Dismiss update notification"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-[#EAE4D5]/65 transition hover:text-white sm:h-9 sm:w-9"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              disabled={updating}
              onClick={handleUpdate}
              className="font-mono-code inline-flex min-h-[44px] items-center gap-1.5 bg-[#c83a06] px-3.5 py-2 text-[11px] font-semibold tracking-[0.14em] text-white uppercase transition hover:bg-[#a83004] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${updating ? "animate-spin" : ""}`}
              />
              {updating ? "Updating..." : "Update Now"}
            </button>
            <button
              type="button"
              onClick={() => setNeedRefresh(false)}
              className="font-mono-code inline-flex min-h-[44px] items-center border border-white/15 bg-white/[0.03] px-3.5 py-2 text-[11px] tracking-[0.12em] text-[#EAE4D5]/75 uppercase transition hover:border-white/35 hover:text-white"
            >
              Later
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
