import { useState } from "react";
import { motion } from "framer-motion";
import emailjs from "@emailjs/browser";
import { toast } from "sonner";
import {
  Mail,
  Phone,
  MapPin,
  Copy,
  Send,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { SiInstagram, SiX } from "react-icons/si";
import EditorialPageHeader from "../components/motion/EditorialPageHeader";
import {
  ScrollReveal,
  SpotlightCard,
} from "../components/motion/ScrollEffects";
import PageMeta, { SITE_URL } from "../components/layout/PageMeta";
import { useProfile } from "../hooks/usePortfolioData";
import { isApiConfigured, submitContactMessage } from "../services/api";
import { getSafeHref } from "../utils/safeUrl";
import { copyToClipboard } from "../utils/clipboard";

export default function Contact() {
  const profile = useProfile();
  const [form, setForm] = useState({
    name: "",
    contact: "",
    subject: "",
    message: "",
    botcheck: "",
  });
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const copyValue = (val, label) => copyToClipboard(val, label);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.botcheck) return;

    if (
      !form.name.trim() ||
      !form.contact.trim() ||
      !form.subject.trim() ||
      !form.message.trim()
    ) {
      setStatus({ type: "error", text: "Please fill in all required fields." });
      return;
    }

    const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    const phoneDigits = form.contact.replace(/[\s+\-()]/g, "");
    const isValidEmail = emailPattern.test(form.contact.trim());
    const isValidPhone = /^\d{7,15}$/.test(phoneDigits);

    if (!isValidEmail && !isValidPhone) {
      setStatus({
        type: "error",
        text: "Please enter a valid email address or phone number.",
      });
      return;
    }

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
    const hasEmailJs = Boolean(serviceId && templateId && publicKey);
    const hasApi = isApiConfigured();

    if (!hasEmailJs && !hasApi) {
      const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(
        form.subject
      )}&body=${encodeURIComponent(
        `From: ${form.name} (${form.contact})\n\n${form.message}`
      )}`;
      toast.info("Opening your email client to send this message...");
      window.location.href = mailto;
      return;
    }

    setSending(true);
    setStatus({ type: "", text: "" });

    let emailSent = false;
    let dbSaved = false;

    if (hasEmailJs) {
      try {
        await emailjs.send(
          serviceId,
          templateId,
          {
            name: form.name.trim(),
            email: form.contact.trim(),
            subject: form.subject.trim(),
            message: form.message.trim(),
            time: new Date().toLocaleString(),
          },
          publicKey
        );
        emailSent = true;
      } catch (err) {
        console.error("EmailJS send failed:", err);
      }
    }

    if (hasApi) {
      try {
        await submitContactMessage({
          name: form.name.trim(),
          contact: form.contact.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
          botcheck: form.botcheck,
        });
        dbSaved = true;
      } catch (err) {
        console.error("Contact API save failed:", err);
      }
    }

    if (emailSent || dbSaved) {
      toast.success("Message sent successfully!");
      setStatus({
        type: "success",
        text: "Thanks for reaching out! I will get back to you soon.",
      });
      setForm({
        name: "",
        contact: "",
        subject: "",
        message: "",
        botcheck: "",
      });
    } else {
      toast.error("Failed to send via form. Try direct email instead.");
      setStatus({
        type: "error",
        text: `Could not deliver right now. Please email me directly at ${profile.email}.`,
      });
    }

    setSending(false);
  };

  return (
    <>
      <PageMeta
        title="Contact & Hire — Bengaluru, India"
        description="Contact Naresh Sanjeev (naresh732003@gmail.com | Bengaluru, India) for MERN Stack Developer, React.js, or Full-Stack Developer roles."
        path="/contact"
        keywords="Hire Naresh Sanjeev, Contact Naresh Sanjeev, MERN Stack Developer Bengaluru, React Developer Hire"
        schema={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: "Contact Naresh Sanjeev",
          url: `${SITE_URL}/contact`,
        }}
      />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8">
        <EditorialPageHeader
          eyebrow="04 // DIRECT CHANNELS"
          title="LET’S BUILD"
          accentWord="SOMETHING"
          subtitle="Open to Frontend / MERN Stack Developer opportunities, interviews, and technical collaborations."
          watermark="MSG"
        />

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Direct Details */}
          <ScrollReveal className="flex flex-col gap-4 lg:col-span-5">
            <SpotlightCard className="studio-panel p-6">
              <h2 className="font-display text-2xl font-bold text-[#EAE4D5]">
                DIRECT DETAILS
              </h2>
              <p className="font-mono-code mt-1 text-xs text-emerald-400 uppercase">
                {profile.availability}
              </p>

              <div className="mt-5 space-y-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => copyValue(profile.email, "Email")}
                  className="flex w-full items-center justify-between border border-white/10 bg-white/[0.02] p-3.5 text-left transition hover:border-[#E8470A]"
                >
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-[#E8470A]" />
                    <div>
                      <p className="font-mono-code text-[10px] text-[#EAE4D5]/50 uppercase">
                        Email
                      </p>
                      <p className="text-sm font-medium text-[#EAE4D5]">
                        {profile.email}
                      </p>
                    </div>
                  </div>
                  <Copy className="h-4 w-4 text-[#EAE4D5]/50" />
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => copyValue(profile.phone, "Phone number")}
                  className="flex w-full items-center justify-between border border-white/10 bg-white/[0.02] p-3.5 text-left transition hover:border-[#E8470A]"
                >
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-[#E8470A]" />
                    <div>
                      <p className="font-mono-code text-[10px] text-[#EAE4D5]/50 uppercase">
                        Phone / WhatsApp
                      </p>
                      <p className="text-sm font-medium text-[#EAE4D5]">
                        {profile.phone}
                      </p>
                    </div>
                  </div>
                  <Copy className="h-4 w-4 text-[#EAE4D5]/50" />
                </motion.button>

                <div className="flex items-center gap-3 border border-white/10 bg-white/[0.02] p-3.5">
                  <MapPin className="h-4 w-4 text-[#E8470A]" />
                  <div>
                    <p className="font-mono-code text-[10px] text-[#EAE4D5]/50 uppercase">
                      Location
                    </p>
                    <p className="text-sm font-medium text-[#EAE4D5]">
                      {profile.location}
                    </p>
                  </div>
                </div>
              </div>
            </SpotlightCard>

            <SpotlightCard className="studio-panel p-6">
              <h2 className="font-mono-code text-xs font-bold tracking-[0.2em] text-[#EAE4D5]/70 uppercase">
                SOCIAL PROFILES
              </h2>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {(profile.socialLinks || []).map((item) => (
                  <motion.a
                    key={item.id}
                    href={getSafeHref(item.url, "#")}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    className="font-mono-code flex items-center gap-2 border border-white/10 bg-white/[0.02] px-3 py-2 text-xs text-[#EAE4D5] transition hover:border-[#E8470A]"
                  >
                    {item.id === "x" ? (
                      <SiX
                        className="h-3.5 w-3.5 text-[#EAE4D5]"
                        aria-hidden="true"
                      />
                    ) : item.id === "instagram" && !item.img ? (
                      <SiInstagram
                        className="h-4 w-4 text-[#E4405F]"
                        aria-hidden="true"
                      />
                    ) : item.img && getSafeHref(item.img) ? (
                      <img
                        src={getSafeHref(item.img)}
                        alt={item.title}
                        className="h-4 w-4 rounded-full object-cover"
                      />
                    ) : null}
                    <span>{item.title}</span>
                  </motion.a>
                ))}
              </div>
            </SpotlightCard>
          </ScrollReveal>

          {/* Right: Form */}
          <ScrollReveal delay={0.05} className="lg:col-span-7">
            <SpotlightCard className="studio-panel p-6 sm:p-8">
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <h2 className="font-display text-2xl font-bold text-[#EAE4D5]">
                  SEND A MESSAGE
                </h2>

                <input
                  type="text"
                  name="botcheck"
                  value={form.botcheck}
                  onChange={handleChange}
                  tabIndex={-1}
                  autoComplete="off"
                  className="hidden"
                  aria-hidden="true"
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="font-mono-code mb-1.5 block text-[11px] text-[#EAE4D5]/70 uppercase"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      placeholder="Jane Doe"
                      value={form.name}
                      onChange={handleChange}
                      required
                      className="w-full border border-white/15 bg-white/[0.02] px-3.5 py-2.5 text-sm text-[#EAE4D5] placeholder-[#EAE4D5]/35 outline-none transition focus:border-[#E8470A]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-info"
                      className="font-mono-code mb-1.5 block text-[11px] text-[#EAE4D5]/70 uppercase"
                    >
                      Email or Phone
                    </label>
                    <input
                      id="contact-info"
                      type="text"
                      name="contact"
                      placeholder="recruiter@company.com"
                      value={form.contact}
                      onChange={handleChange}
                      required
                      className="w-full border border-white/15 bg-white/[0.02] px-3.5 py-2.5 text-sm text-[#EAE4D5] placeholder-[#EAE4D5]/35 outline-none transition focus:border-[#E8470A]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="font-mono-code mb-1.5 block text-[11px] text-[#EAE4D5]/70 uppercase"
                  >
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    name="subject"
                    placeholder="Frontend / MERN Developer Opportunity"
                    value={form.subject}
                    onChange={handleChange}
                    required
                    className="w-full border border-white/15 bg-white/[0.02] px-3.5 py-2.5 text-sm text-[#EAE4D5] placeholder-[#EAE4D5]/35 outline-none transition focus:border-[#E8470A]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="font-mono-code mb-1.5 block text-[11px] text-[#EAE4D5]/70 uppercase"
                  >
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    placeholder="Write your message here..."
                    value={form.message}
                    onChange={handleChange}
                    required
                    className="w-full resize-y border border-white/15 bg-white/[0.02] px-3.5 py-2.5 text-sm text-[#EAE4D5] placeholder-[#EAE4D5]/35 outline-none transition focus:border-[#E8470A]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="font-mono-code mt-1 inline-flex items-center justify-center gap-2 bg-[#c83a06] px-5 py-3 text-xs font-semibold tracking-[0.16em] text-white uppercase transition hover:bg-[#a83004] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {sending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Send Message
                    </>
                  )}
                </button>

                {status.text && (
                  <div
                    role={status.type === "error" ? "alert" : "status"}
                    aria-live={status.type === "error" ? "assertive" : "polite"}
                    className={`flex items-center gap-2 border px-4 py-3 text-xs sm:text-sm ${
                      status.type === "success"
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                        : "border-rose-500/30 bg-rose-500/10 text-rose-300"
                    }`}
                  >
                    {status.type === "success" && (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    )}
                    <span>{status.text}</span>
                  </div>
                )}
              </form>
            </SpotlightCard>
          </ScrollReveal>
        </div>
      </div>
    </>
  );
}
