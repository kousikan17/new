import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Mail, Phone, Linkedin, Instagram, Github, Twitter, Send, Loader2, Map } from "lucide-react";
import SEO from "../../components/public/SEO";
import { publicApi } from "../../services/api";
import { useToast } from "../../context/ToastContext";

const initialForm = { name: "", email: "", phone: "", subject: "", message: "" };

export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [content, setContent] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    publicApi
      .getPages()
      .then((res) => setContent(res.data.pages?.contact || null))
      .catch(() => setContent(null));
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
      <SEO title="Contact" description="Get in touch with CTUG Association — reach out with questions, collaboration ideas, or feedback." />

      <section className="relative overflow-hidden bg-ink-950 py-16 text-center border-b border-white/8">
        <div className="pointer-events-none absolute inset-0 bg-grid-overlay bg-[size:36px_36px] opacity-30" />
        <div className="container-page relative">
          <h1 className="text-4xl sm:text-5xl font-bold text-slate-50">{content?.title || "Contact Us"}</h1>
          <p className="mx-auto mt-4 max-w-xl text-slate-400">
            {content?.description || "Questions, collaboration ideas, or feedback — we'd love to hear from you."}
          </p>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="grid gap-10 lg:grid-cols-5">
          <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="lg:col-span-2 space-y-6">
            <div className="card p-6 hover:border-electric-500/30">
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">Get in Touch</h3>
              <ul className="space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 mt-0.5 text-royal-400 shrink-0" />
                  <span className="text-navy-700">
                    Department of Computer Science, CTUG Institute of Technology, Campus Road, City — 400001
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-royal-400 shrink-0" />
                  <a href="mailto:association@ctugassociation.org" className="text-navy-700 hover:text-royal-400">
                    association@ctugassociation.org
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-royal-400 shrink-0" />
                  <a href="tel:+910000000000" className="text-navy-700 hover:text-royal-400">
                    +91 00000 00000
                  </a>
                </li>
              </ul>
              <div className="mt-6 flex gap-3">
                {[Linkedin, Instagram, Github, Twitter].map((Icon, i) => (
                  <a key={i} href="#" aria-label="Social link" className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-50 text-navy-500 hover:bg-royal-500 hover:text-white transition-colors">
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>

            <div className="relative overflow-hidden rounded-2xl border border-white/8 h-56 bg-white/[0.02] flex flex-col items-center justify-center gap-2 text-slate-500 text-sm">
              <div className="pointer-events-none absolute inset-0 bg-grid-overlay bg-[size:24px_24px] opacity-40" />
              <Map className="relative h-6 w-6 text-electric-400" />
              <span className="relative">Campus map placeholder</span>
            </div>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            onSubmit={handleSubmit}
            className="card lg:col-span-3 space-y-5 p-6 sm:p-8"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="name">Name</label>
                <input id="name" name="name" value={form.name} onChange={handleChange} className="input" placeholder="Your name" required />
              </div>
              <div>
                <label className="label" htmlFor="email">Email</label>
                <input id="email" type="email" name="email" value={form.email} onChange={handleChange} className="input" placeholder="you@example.com" required />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="phone">Phone (optional)</label>
                <input id="phone" name="phone" value={form.phone} onChange={handleChange} className="input" placeholder="9876543210" />
              </div>
              <div>
                <label className="label" htmlFor="subject">Subject</label>
                <input id="subject" name="subject" value={form.subject} onChange={handleChange} className="input" placeholder="How can we help?" required />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="message">Message</label>
              <textarea id="message" name="message" value={form.message} onChange={handleChange} rows={5} className="input resize-none" placeholder="Write your message..." required />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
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
