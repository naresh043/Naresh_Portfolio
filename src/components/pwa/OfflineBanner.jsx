import { AnimatePresence, motion } from "framer-motion";
import { RefreshCw, WifiOff } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { usePWAInstall } from "../../hooks/usePWAInstall";

export default function OfflineBanner() {
  const { isOnline } = usePWAInstall();
  const queryClient = useQueryClient();

  const handleRetry = () => {
    if (navigator.onLine) {
      queryClient.invalidateQueries({ queryKey: ["portfolio-snapshot"] });
      queryClient.invalidateQueries({ queryKey: ["public-api-health"] });
      queryClient.invalidateQueries({ queryKey: ["github-profile"] });
      queryClient.invalidateQueries({ queryKey: ["github-repositories"] });
      queryClient.invalidateQueries({ queryKey: ["github-contributions"] });
      queryClient.invalidateQueries({ queryKey: ["github-activity"] });
      queryClient.invalidateQueries({ queryKey: ["linkedin-updates"] });
    } else {
      window.location.reload();
    }
  };

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.2 }}
          className="no-print border-b border-[#E8470A]/40 bg-[#170c07]/95 px-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] py-2 text-[#EAE4D5]"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <p className="font-mono-code flex items-center gap-2 text-[11px] tracking-[0.12em] uppercase">
              <WifiOff className="h-3.5 w-3.5 shrink-0 text-[#E8470A]" />
              <span>
                You&apos;re offline — showing cached portfolio snapshot.
              </span>
            </p>
            <button
              type="button"
              onClick={handleRetry}
              className="font-mono-code inline-flex min-h-[44px] items-center gap-1.5 border border-[#E8470A]/50 bg-[#E8470A]/15 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-[#EAE4D5] uppercase transition hover:bg-[#E8470A] hover:text-white"
            >
              <RefreshCw className="h-3 w-3" />
              Retry
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
