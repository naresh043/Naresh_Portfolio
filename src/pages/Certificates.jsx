import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import EditorialPageHeader from "../components/motion/EditorialPageHeader";
import {
  ScrollReveal,
  SpotlightCard,
} from "../components/motion/ScrollEffects";
import PageMeta, { SITE_URL } from "../components/layout/PageMeta";
import { CERTIFICATE_TABS } from "../data/certificates";
import { useCertificates } from "../hooks/usePortfolioData";
import { useModalLock } from "../hooks/useModalLock";
import { useDialogFocus } from "../hooks/useDialogFocus";
import { getSafeHref } from "../utils/safeUrl";

export default function Certificates() {
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [brokenImages, setBrokenImages] = useState({});
  const lightboxRef = useRef(null);
  const certificates = useCertificates();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return certificates.filter((c) => {
      const matchesTab = tab === "all" || c.category === tab;
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.org.toLowerCase().includes(q) ||
        c.tag.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [tab, query, certificates]);

  const selectedCert =
    selectedIndex !== null ? (filtered[selectedIndex] ?? null) : null;

  const closeLightbox = useCallback(() => setSelectedIndex(null), []);
  useModalLock(Boolean(selectedCert));
  useDialogFocus(Boolean(selectedCert), lightboxRef, closeLightbox);

  useEffect(() => {
    if (selectedIndex === null) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "ArrowRight") {
        setSelectedIndex((i) => (i + 1) % filtered.length);
      }
      if (e.key === "ArrowLeft") {
        setSelectedIndex((i) => (i - 1 + filtered.length) % filtered.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedIndex, filtered.length]);

  return (
    <>
      <PageMeta
        title="Certifications & Full-Stack Training"
        description="Verified technical, AlterSquare internship, JavaScript, Figma, and engineering certifications earned by Naresh Sanjeev (Sanjeevappa Gari Naresh)."
        path="/certificates"
        keywords="Naresh Sanjeev Certificates, AlterSquare Internship Certificate, Full-Stack Developer Certifications"
        schema={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: `${SITE_URL}/`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "Certificates",
              item: `${SITE_URL}/certificates`,
            },
          ],
        }}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
        <EditorialPageHeader
          eyebrow={`VERIFIED CREDENTIALS // ${certificates.length} TOTAL`}
          title="CERTIFICATES &"
          accentWord="TRAINING"
          subtitle="Internships, full-stack programs, JavaScript/Python foundations, and engineering credentials."
          watermark="CERT"
          rightSlot={
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#E8470A]" />
              <input
                type="search"
                aria-label="Search certificate or issuer"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(null);
                }}
                placeholder="Search certificate or issuer..."
                className="w-full border border-white/15 bg-white/[0.02] py-2 pr-3 pl-9 text-sm text-[#EAE4D5] placeholder-[#EAE4D5]/40 outline-none transition focus:border-[#E8470A]"
              />
            </div>
          }
        />

        {/* Category Tabs */}
        <div
          role="group"
          aria-label="Filter certificates by category"
          className="mt-6 flex flex-wrap gap-2"
        >
          {CERTIFICATE_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tab === t.id}
              onClick={() => {
                setTab(t.id);
                setSelectedIndex(null);
              }}
              className={`font-mono-code border px-4 py-1.5 text-[11px] font-semibold tracking-wider uppercase transition ${
                tab === t.id
                  ? "border-[#E8470A] bg-[#E8470A]/15 text-[#EAE4D5]"
                  : "border-white/15 bg-white/[0.02] text-[#EAE4D5]/70 hover:border-white/30 hover:text-[#EAE4D5]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="studio-panel mt-8 p-10 text-center">
            <p className="text-sm text-[#EAE4D5]/75">
              {query.trim()
                ? `No certificates found matching “${query.trim()}”.`
                : "No certificates found in this category."}
            </p>
            <button
              type="button"
              onClick={() => {
                setTab("all");
                setQuery("");
                setSelectedIndex(null);
              }}
              className="font-mono-code mt-4 bg-[#c83a06] px-4 py-2 text-xs font-semibold tracking-wider text-white uppercase hover:bg-[#a83004]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence mode="popLayout">
              {filtered.map((cert, idx) => (
                <ScrollReveal
                  key={cert.id}
                  delay={(idx % 4) * 0.04}
                  className="flex w-full"
                >
                  <SpotlightCard className="studio-panel group flex w-full flex-col transition hover:border-[#E8470A]/50">
                    <article className="flex h-full w-full flex-col">
                      <button
                        type="button"
                        onClick={() => setSelectedIndex(idx)}
                        aria-label={`Preview ${cert.title}`}
                        className="relative h-44 w-full overflow-hidden bg-[#050505] p-2 text-left"
                      >
                        {brokenImages[cert.id] ? (
                          <div className="flex h-full w-full items-center justify-center border border-white/10 bg-white/[0.02] px-4 text-center font-mono-code text-[11px] text-[#EAE4D5]/65">
                            Preview unavailable
                          </div>
                        ) : (
                          <img
                            src={getSafeHref(cert.img)}
                            alt={cert.title}
                            loading="lazy"
                            onError={() =>
                              setBrokenImages((prev) => ({
                                ...prev,
                                [cert.id]: true,
                              }))
                            }
                            className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                          />
                        )}
                        <span className="font-mono-code absolute top-3 right-3 border border-[#E8470A]/40 bg-black/90 px-2 py-0.5 text-[10px] font-semibold text-[#E8470A] uppercase">
                          {cert.tag}
                        </span>
                      </button>

                      <div className="flex flex-1 flex-col p-4">
                        <h2 className="font-display text-xl font-bold text-[#EAE4D5]">
                          {cert.title}
                        </h2>
                        <p className="font-mono-code mt-1 text-[11px] text-[#E8470A]">
                          {cert.org} • {cert.date}
                        </p>
                        <p className="mt-2 flex-1 text-xs leading-relaxed text-[#EAE4D5]/65">
                          {cert.description}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedIndex(idx)}
                            className="font-mono-code inline-flex flex-1 items-center justify-center gap-1.5 border border-white/15 bg-white/[0.02] px-3 py-2 text-[11px] font-semibold tracking-wider text-[#EAE4D5] uppercase transition hover:border-[#E8470A] hover:bg-[#E8470A] hover:text-white"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Preview
                          </button>
                          {getSafeHref(cert.credentialUrl) && (
                            <a
                              href={getSafeHref(cert.credentialUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono-code inline-flex items-center justify-center gap-1 border border-[#E8470A]/40 bg-[#E8470A]/10 px-3 py-2 text-[11px] font-semibold text-[#E8470A] uppercase transition hover:bg-[#E8470A] hover:text-white"
                            >
                              Verify
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  </SpotlightCard>
                </ScrollReveal>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md"
          >
            <motion.div
              ref={lightboxRef}
              role="dialog"
              aria-modal="true"
              aria-label={selectedCert.title}
              tabIndex={-1}
              data-lenis-prevent
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-y-auto border border-white/15 bg-[#101010] p-4 outline-none sm:p-6"
            >
              <div className="flex items-start justify-between gap-4 pb-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#EAE4D5]">
                    {selectedCert.title}
                  </h2>
                  <p className="font-mono-code text-xs text-[#E8470A]">
                    {selectedCert.org} • {selectedCert.date}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {getSafeHref(selectedCert.credentialUrl) && (
                    <a
                      href={getSafeHref(selectedCert.credentialUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono-code inline-flex items-center gap-1.5 bg-[#c83a06] px-3 py-2 text-xs font-semibold text-white uppercase hover:bg-[#a83004]"
                    >
                      Verify
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedIndex(null)}
                    aria-label="Close certificate preview"
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-white/15 bg-white/[0.03] p-2 text-[#EAE4D5] hover:border-[#E8470A]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-black p-2">
                {brokenImages[selectedCert.id] ||
                !getSafeHref(selectedCert.img) ? (
                  <div className="flex h-64 w-full items-center justify-center border border-white/10 bg-white/[0.02] px-4 text-center font-mono-code text-xs text-[#EAE4D5]/65">
                    Certificate preview unavailable
                  </div>
                ) : (
                  <img
                    src={getSafeHref(selectedCert.img)}
                    alt={selectedCert.title}
                    onError={() =>
                      setBrokenImages((prev) => ({
                        ...prev,
                        [selectedCert.id]: true,
                      }))
                    }
                    className="max-h-[68vh] w-auto object-contain"
                  />
                )}
              </div>

              {filtered.length > 1 && (
                <div className="mt-4 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex(
                        (i) => (i - 1 + filtered.length) % filtered.length
                      )
                    }
                    className="font-mono-code inline-flex min-h-[44px] items-center gap-1 border border-white/15 bg-white/[0.03] px-3 py-1.5 text-xs text-[#EAE4D5] uppercase hover:border-[#E8470A]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </button>
                  <span className="font-mono-code text-xs text-[#EAE4D5]/60">
                    {selectedIndex + 1} / {filtered.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex((i) => (i + 1) % filtered.length)
                    }
                    className="font-mono-code inline-flex min-h-[44px] items-center gap-1 border border-white/15 bg-white/[0.03] px-3 py-1.5 text-xs text-[#EAE4D5] uppercase hover:border-[#E8470A]"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
