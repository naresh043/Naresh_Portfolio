import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Search } from "lucide-react";
import { useProfile } from "../hooks/usePortfolioData";
import { useDialogFocus } from "../hooks/useDialogFocus";
import { useModalLock } from "../hooks/useModalLock";
import InstallButton from "./pwa/InstallButton";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Projects", to: "/projects" },
  { label: "Architecture", to: "/skills" },
  { label: "Certificates", to: "/certificates" },
  { label: "Resume", to: "/resume" },
  { label: "About", to: "/about" },
  { label: "Dev Log", to: "/blog" },
  { label: "Activity", to: "/activity" },
  { label: "Contact", to: "/contact" },
];

function Navbar({ onOpenPalette }) {
  const profile = useProfile();
  const [openPath, setOpenPath] = useState(null);
  const [statusIdx, setStatusIdx] = useState(0);
  const headerRef = useRef(null);
  const drawerRef = useRef(null);
  const { pathname } = useLocation();
  const isOpen = openPath === pathname;

  const statusCycle = useMemo(
    () => [
      (profile.role || "MERN Stack Developer").toUpperCase(),
      (profile.availability || "Open to Work").toUpperCase(),
      "REACT • NODE • MONGODB",
      (profile.location || "Bengaluru, India").toUpperCase(),
    ],
    [profile.role, profile.availability, profile.location]
  );

  const closeDrawer = useCallback(() => setOpenPath(null), []);
  useDialogFocus(isOpen, drawerRef, closeDrawer);
  useModalLock(isOpen);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return undefined;
    const syncHeight = () => {
      document.documentElement.style.setProperty(
        "--header-h",
        `${Math.round(el.offsetHeight)}px`
      );
    };
    syncHeight();
    const ro = new ResizeObserver(syncHeight);
    ro.observe(el);
    window.addEventListener("orientationchange", syncHeight);
    return () => {
      ro.disconnect();
      window.removeEventListener("orientationchange", syncHeight);
    };
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return undefined;

    const id = window.setInterval(() => {
      setStatusIdx((prev) => (prev + 1) % statusCycle.length);
    }, 3200);
    return () => clearInterval(id);
  }, [statusCycle.length]);

  return (
    <>
      <header
        ref={headerRef}
        className="no-print sticky top-0 z-50 border-b border-white/[0.08] bg-[#0a0a0a]/90 pt-[env(safe-area-inset-top,0px)] backdrop-blur-xl"
      >
        <div className="mx-auto flex min-h-[var(--nav-height)] max-w-7xl items-center justify-between gap-3 py-2 pr-[max(1rem,env(safe-area-inset-right,0px))] pl-[max(1rem,env(safe-area-inset-left,0px))] sm:px-6 sm:py-3 lg:px-8">
          {/* Brand HUD */}
          <Link to="/" className="group flex shrink-0 items-center gap-3">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#E8470A] shadow-[0_0_12px_rgba(232,71,10,0.8)] transition group-hover:scale-125" />
            <div className="flex flex-col leading-none sm:w-[190px] lg:w-auto xl:w-[220px]">
              <span className="font-mono-code text-xs font-semibold tracking-[0.22em] text-[#EAE4D5] uppercase transition group-hover:text-white sm:text-sm">
                NARESH.DEV
              </span>
              <span
                aria-hidden="true"
                className="font-mono-code mt-1 hidden h-[14px] overflow-hidden text-[10px] tracking-[0.16em] whitespace-nowrap text-[#EAE4D5]/65 uppercase sm:block lg:hidden xl:block"
              >
                <AnimatePresence mode="wait">
                  <motion.span
                    key={statusIdx % statusCycle.length}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="inline-block"
                  >
                    {statusCycle[statusIdx % statusCycle.length]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </div>
          </Link>

          {/* Desktop Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-0.5 lg:flex xl:gap-1"
          >
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  `font-mono-code relative px-1.5 py-1.5 text-[10px] font-medium tracking-[0.06em] uppercase whitespace-nowrap transition xl:px-3 xl:text-[11px] xl:tracking-[0.14em] ${
                    isActive
                      ? "text-[#EAE4D5]"
                      : "text-[#EAE4D5]/65 hover:text-[#EAE4D5]"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{link.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                        className="absolute right-1.5 bottom-0 left-1.5 h-[2px] bg-[#E8470A] xl:right-2 xl:left-2"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenPalette}
              aria-label="Open quick command palette"
              className="font-mono-code inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded border border-white/15 bg-white/[0.03] px-2.5 py-2 text-[11px] tracking-[0.14em] text-[#EAE4D5]/85 uppercase transition hover:border-[#E8470A]/60 hover:text-white lg:min-h-0 lg:min-w-0 lg:py-1.5"
            >
              <Search className="h-4 w-4 text-[#E8470A] lg:h-3.5 lg:w-3.5" />
              <span className="hidden sm:inline lg:hidden xl:inline">Index</span>
              <kbd className="hidden rounded border border-white/15 bg-black/60 px-1.5 py-0.5 text-[10px] text-[#EAE4D5]/70 sm:inline">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() =>
                setOpenPath((prev) => (prev === pathname ? null : pathname))
              }
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              aria-controls="mobile-nav-drawer"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-white/15 bg-white/[0.03] p-2 text-[#EAE4D5] transition hover:border-[#E8470A]/60 lg:hidden"
            >
              {isOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawer}
            className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm lg:hidden"
          >
            <motion.aside
              id="mobile-nav-drawer"
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation menu"
              tabIndex={-1}
              data-lenis-prevent
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto flex h-[100dvh] w-full max-w-sm flex-col overflow-y-auto border-l border-white/10 bg-[#0a0a0a] pt-[env(safe-area-inset-top,0px)] pr-[max(1rem,env(safe-area-inset-right,0px))] pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] pl-[max(1rem,env(safe-area-inset-left,0px))] outline-none"
            >
              <div className="flex items-center justify-between border-b border-white/10 py-3">
                <span className="inline-flex items-center gap-2 font-mono-code text-xs font-semibold tracking-[0.22em] text-[#EAE4D5] uppercase">
                  <span className="h-2 w-2 rounded-full bg-[#E8470A]" />
                  NARESH.DEV
                </span>
                <button
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close navigation menu"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded border border-white/15 bg-white/[0.03] text-[#EAE4D5] transition hover:border-[#E8470A]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav
                aria-label="Mobile navigation links"
                className="mt-4 flex flex-1 flex-col gap-2"
              >
                {NAV_LINKS.map((link, idx) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === "/"}
                    onClick={closeDrawer}
                    className={({ isActive }) =>
                      `flex min-h-[50px] items-center justify-between border px-4 py-3 transition ${
                        isActive
                          ? "border-[#E8470A]/60 bg-[#E8470A]/10 text-[#EAE4D5]"
                          : "border-white/10 bg-white/[0.02] text-[#EAE4D5]/80 hover:border-white/25 hover:text-white"
                      }`
                    }
                  >
                    <span className="font-display text-2xl font-bold tracking-tight">
                      {link.label}
                    </span>
                    <span className="font-mono-code text-[11px] text-[#E8470A]">
                      {String(idx).padStart(2, "0")}
                    </span>
                  </NavLink>
                ))}
              </nav>

              <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4">
                <InstallButton variant="drawer" onAction={closeDrawer} />
                <button
                  type="button"
                  onClick={() => {
                    closeDrawer();
                    onOpenPalette?.();
                  }}
                  className="font-mono-code flex min-h-[46px] w-full items-center justify-between border border-white/15 bg-white/[0.03] px-4 py-2.5 text-xs tracking-[0.14em] text-[#EAE4D5]/85 uppercase transition hover:border-[#E8470A]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Search className="h-4 w-4 text-[#E8470A]" />
                    Quick Index
                  </span>
                  <span className="text-[10px] text-[#EAE4D5]/60">SEARCH</span>
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default memo(Navbar);
