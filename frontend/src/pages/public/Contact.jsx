import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MapPin, Mail, Phone, Linkedin, Instagram, Github, Twitter, Send, Loader2, Sparkles } from "lucide-react";
import SEO from "../../components/public/SEO";
import { AmbientGlow, CosmicGrid, HudCorner } from "../../components/public/CosmicBackdrop";
import { publicApi } from "../../services/api";
import { useToast } from "../../context/ToastContext";

const initialForm = { name: "", email: "", phone: "", subject: "", message: "" };

export default function Contact() {
  const prefersReducedMotion = useReducedMotion();
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [pageContent, setPageContent] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    publicApi
      .getPages()
      .then((res) => {
        const pages = res.data.data || [];
        setPageContent(pages.find((p) => p.slug === "contact") || null);
      })
      .catch(() => setPageContent(null));
  }, []);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.subject || !form.message) {
      showToast("Please fill in all required fields.", "error");
      return;
    }
    setSubmitting(true);
    try {
      const res = await publicApi.submitContact(form);
      showToast(res.data.message || "Message sent successfully.", "success");
      setForm(initialForm);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to send message. Please try again.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEO
        title="Contact"
        description="Get in touch with CTUG Association — reach out with questions, collaboration ideas, or feedback."
      />

      <section className="relative overflow-hidden border-b border-[#4A3827] bg-mocha-hero pt-16 pb-16 text-center text-[#FFFAF2] sm:pt-24 sm:pb-20">
        <CosmicGrid className="opacity-20" />
        <AmbientGlow color="purple" className="-top-20 left-1/4 h-72 w-72 opacity-30" />
        <AmbientGlow color="cyan" className="bottom-0 right-1/4 h-64 w-64 opacity-20" />

        <div className="container-page relative z-10 flex flex-col items-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#F4D9A0]/40 bg-[#4A3827] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#F4D9A0]">
            <Sparkles className="h-3.5 w-3.5" /> Connect With CTUG
          </span>
          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-4xl font-bold tracking-tight text-[#FFFFFF] sm:text-6xl"
          >
            {pageContent?.heading || "Contact Us"}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="mt-4 max-w-2xl text-base text-[#FFFAF2]/85 sm:text-lg"
          >
            {pageContent?.description || "Questions, collaboration ideas, event partnerships, or feedback — we'd love to hear from you."}
          </motion.p>
        </div>
      </section>

      <section className="container-page py-16 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-5">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-2"
          >
            <div className="nexus-card relative h-full overflow-hidden p-8 sm:p-10">
              <HudCorner className="bottom-0 right-0 rotate-90 text-[#C8792C]" />
              <h2 className="font-display mb-6 text-2xl font-bold text-[#5B4632]">Get in Touch</h2>
              <ul className="space-y-6 text-sm sm:text-base text-[#756B60]">
                <li className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E8DCC8] bg-[#F4D9A0]/60 text-[#5B4632]">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <span className="leading-relaxed">
                    Department of Computer Science, CTUG Institute of Technology, Campus Road, City — 400001
                  </span>
                </li>
                <li className="flex items-center gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E8DCC8] bg-[#F4D9A0]/60 text-[#5B4632]">
                    <Mail className="h-4 w-4" />
                  </span>
                  <a href="mailto:association@ctugassociation.org" className="hover:text-[#C8792C] transition-colors">
                    association@ctugassociation.org
                  </a>
                </li>
                <li className="flex items-center gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E8DCC8] bg-[#F4D9A0]/60 text-[#5B4632]">
                    <Phone className="h-4 w-4" />
                  </span>
                  <a href="tel:+910000000000" className="hover:text-[#C8792C] transition-colors">
                    +91 00000 00000
                  </a>
                </li>
              </ul>

              <div className="mt-10 border-t border-[#E8DCC8] pt-8">
                <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#756B60]">
                  Follow CTUG
                </p>
                <div className="flex gap-3">
                  {[
                    { Icon: Linkedin, label: "LinkedIn" },
                    { Icon: Instagram, label: "Instagram" },
                    { Icon: Github, label: "GitHub" },
                    { Icon: Twitter, label: "Twitter" },
                  ].map(({ Icon, label }) => (
                    <a
                      key={label}
                      href="#top"
                      onClick={(e) => {
                        e.preventDefault();
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      aria-label={label}
                      className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8DCC8] bg-[#FFFAF2] text-[#5B4632] transition-all hover:border-[#C8792C] hover:bg-[#F4D9A0] hover:text-[#29231D]"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, x: 16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            onSubmit={handleSubmit}
            className="nexus-card lg:col-span-3 space-y-6 p-8 sm:p-10"
          >
            <h2 className="font-display text-2xl font-bold text-[#5B4632]">Send a Message</h2>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="name">
                  Name <span className="text-[#C8792C]">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="input"
                  placeholder="Your name"
                  required
                />
              </div>
              <div>
                <label className="label" htmlFor="email">
                  Email <span className="text-[#C8792C]">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="input"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="phone">
                  Phone (optional)
                </label>
                <input
                  id="phone"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className="input"
                  placeholder="9876543210"
                />
              </div>
              <div>
                <label className="label" htmlFor="subject">
                  Subject <span className="text-[#C8792C]">*</span>
                </label>
                <input
                  id="subject"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  className="input"
                  placeholder="How can we help?"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="message">
                Message <span className="text-[#C8792C]">*</span>
              </label>
              <textarea
                id="message"
                name="message"
                value={form.message}
                onChange={handleChange}
                rows={5}
                className="input resize-none"
                placeholder="Write your message..."
                required
              />
            </div>

            <button type="submit" disabled={submitting} className="btn btn-primary w-full sm:w-auto">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Sending...
                </>
              ) : (
                <>
                  Send Message <Send className="h-4 w-4" />
                </>
              )}
            </button>
          </motion.form>
        </div>
      </section>
    </>
  );
}
