import { memo, useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Search } from "lucide-react";

const STATUS_CYCLE = [
  "MERN STACK ENGINEER",
  "AVAILABLE FOR WORK",
  "REACT • NODE • MONGODB",
  "BASED IN INDIA",
];

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Projects", to: "/projects" },
  { label: "Architecture", to: "/skills" },
  { label: "Certificates", to: "/certificates" },
  { label: "Resume", to: "/resume" },
  { label: "About", to: "/about" },
  { label: "Dev Log", to: "/blog" },
  { label: "Contact", to: "/contact" },
];

function Navbar({ onOpenPalette }) {
  const [openPath, setOpenPath] = useState(null);
  const [statusIdx, setStatusIdx] = useState(0);
  const { pathname } = useLocation();
  const isOpen = openPath === pathname;

  useEffect(() => {
    const id = window.setInterval(() => {
      setStatusIdx((prev) => (prev + 1) % STATUS_CYCLE.length);
    }, 3000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpenPath(null);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <header className="no-print sticky top-0 z-50 border-b border-white/[0.08] bg-[#0a0a0a]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand HUD */}
          <Link to="/" className="group flex shrink-0 items-center gap-3">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#E8470A] shadow-[0_0_12px_rgba(232,71,10,0.8)] transition group-hover:scale-125" />
            <div className="flex flex-col leading-none sm:w-[205px]">
              <span className="font-mono-code text-xs font-semibold tracking-[0.22em] text-[#EAE4D5] uppercase transition group-hover:text-white sm:text-sm">
                NARESH.DEV
              </span>
              <span className="font-mono-code mt-1 hidden h-[14px] overflow-hidden whitespace-nowrap text-[10px] tracking-[0.18em] text-[#EAE4D5]/50 uppercase sm:block">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={statusIdx}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.22 }}
                    className="inline-block"
                  >
                    {STATUS_CYCLE[statusIdx]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </div>
          </Link>

          {/* Desktop Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 lg:flex"
          >
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  `font-mono-code relative px-3 py-1.5 text-[11px] font-medium tracking-[0.14em] uppercase transition ${
                    isActive
                      ? "text-[#EAE4D5]"
                      : "text-[#EAE4D5]/55 hover:text-[#EAE4D5]"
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
                        className="absolute right-2 bottom-0 left-2 h-[2px] bg-[#E8470A]"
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
              className="font-mono-code inline-flex items-center gap-2 rounded border border-white/15 bg-white/[0.03] px-2.5 py-1.5 text-[11px] tracking-[0.14em] text-[#EAE4D5]/80 uppercase transition hover:border-[#E8470A]/60 hover:text-white"
            >
              <Search className="h-3.5 w-3.5 text-[#E8470A]" />
              <span className="hidden sm:inline">Index</span>
              <kbd className="hidden rounded border border-white/15 bg-black/60 px-1.5 py-0.5 text-[10px] text-[#EAE4D5]/60 sm:inline">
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
              className="inline-flex items-center justify-center rounded border border-white/15 bg-white/[0.03] p-2 text-[#EAE4D5] transition hover:border-[#E8470A]/60 lg:hidden"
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
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-[57px] bottom-0 z-50 overflow-y-auto border-t border-white/10 bg-[#0a0a0a]/98 px-4 py-6 backdrop-blur-xl lg:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="mx-auto flex max-w-md flex-col gap-2"
            >
              {NAV_LINKS.map((link, idx) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === "/"}
                  onClick={() => setOpenPath(null)}
                  className={({ isActive }) =>
                    `flex items-center justify-between border px-4 py-3.5 transition ${
                      isActive
                        ? "border-[#E8470A]/60 bg-[#E8470A]/10 text-[#EAE4D5]"
                        : "border-white/10 bg-white/[0.02] text-[#EAE4D5]/75 hover:border-white/25 hover:text-white"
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
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default memo(Navbar);
