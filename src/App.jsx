import { Suspense, lazy, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/layout/Footer";
import ErrorBoundary from "./components/layout/ErrorBoundary";
import CommandPalette from "./components/layout/CommandPalette";
import BootPreloader from "./components/motion/BootPreloader";
import CustomCursor from "./components/motion/CustomCursor";
import ScrollProgressBar from "./components/motion/ScrollProgressBar";
import { LenisProvider } from "./context/LenisContext";

const Home = lazy(() => import("./pages/Home"));
const Projects = lazy(() => import("./pages/Projects"));
const ProjectCaseStudy = lazy(() => import("./pages/ProjectCaseStudy"));
const Skills = lazy(() => import("./pages/Skills"));
const Certificates = lazy(() => import("./pages/Certificates"));
const Resume = lazy(() => import("./pages/Resume"));
const About = lazy(() => import("./pages/About"));
const Blog = lazy(() => import("./pages/Blog"));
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
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith("/admin");

  return (
    <LenisProvider enabled={!isAdminRoute} paused={paletteOpen}>
      <div className="flex min-h-screen flex-col bg-[#0a0a0a] text-[#EAE4D5]">
        {!isAdminRoute && (
          <>
            <ScrollProgressBar />
            <BootPreloader />
            <CustomCursor />
            <Navbar onOpenPalette={() => setPaletteOpen(true)} />
            <CommandPalette open={paletteOpen} setOpen={setPaletteOpen} />
          </>
        )}

        <main className="flex-1">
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
                <Route path="/contact" element={<Contact />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </main>

        {!isAdminRoute && (
          <Footer onOpenPalette={() => setPaletteOpen(true)} />
        )}
      </div>
    </LenisProvider>
  );
}
