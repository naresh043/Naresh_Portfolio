import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/layout/Footer";
import ErrorBoundary from "./components/layout/ErrorBoundary";
import BootPreloader from "./components/motion/BootPreloader";
import CustomCursor from "./components/motion/CustomCursor";
import ScrollProgressBar from "./components/motion/ScrollProgressBar";
import { LenisProvider } from "./context/LenisContext";
import OfflineBanner from "./components/pwa/OfflineBanner";
import UpdateNotification from "./components/pwa/UpdateNotification";
import InstallPrompt from "./components/pwa/InstallPrompt";

const CommandPalette = lazy(() => import("./components/layout/CommandPalette"));
const Home = lazy(() => import("./pages/Home"));
const Projects = lazy(() => import("./pages/Projects"));
const ProjectCaseStudy = lazy(() => import("./pages/ProjectCaseStudy"));
const Skills = lazy(() => import("./pages/Skills"));
const Certificates = lazy(() => import("./pages/Certificates"));
const Resume = lazy(() => import("./pages/Resume"));
const About = lazy(() => import("./pages/About"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const Activity = lazy(() => import("./pages/Activity"));
const Contact = lazy(() => import("./pages/Contact"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-[#0a0a0a]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#E8470A]/25 border-t-[#E8470A]" />
        <p className="font-mono-code text-[11px] tracking-[0.22em] text-[#EAE4D5]/55 uppercase">
          Loading Module...
        </p>
      </div>
    </div>
  );
}

export default function App() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteMounted, setPaletteMounted] = useState(false);
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith("/admin");

  const openPalette = useCallback(() => {
    setPaletteMounted(true);
    setPaletteOpen(true);
  }, []);

  useEffect(() => {
    if (isAdminRoute) return undefined;
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteMounted(true);
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isAdminRoute]);

  return (
    <LenisProvider enabled={!isAdminRoute} paused={paletteOpen}>
      <div className="flex min-h-screen flex-col bg-[#0a0a0a] text-[#EAE4D5]">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {!isAdminRoute && (
          <>
            <ScrollProgressBar />
            <BootPreloader />
            <CustomCursor />
            <Navbar onOpenPalette={openPalette} />
            <OfflineBanner />
            {paletteMounted && (
              <Suspense fallback={null}>
                <CommandPalette open={paletteOpen} setOpen={setPaletteOpen} />
              </Suspense>
            )}
          </>
        )}

        <UpdateNotification />

        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          <ErrorBoundary>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/projects" element={<Projects />} />
                <Route path="/projects/:slug" element={<ProjectCaseStudy />} />
                <Route path="/skills" element={<Skills />} />
                <Route path="/architecture" element={<Skills />} />
                <Route path="/certificates" element={<Certificates />} />
                <Route path="/resume" element={<Resume />} />
                <Route path="/about" element={<About />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:slug" element={<BlogPost />} />
                <Route path="/activity" element={<Activity />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>

        {!isAdminRoute && (
          <>
            <Footer onOpenPalette={openPalette} />
            <InstallPrompt />
          </>
        )}
      </div>
    </LenisProvider>
  );
}
