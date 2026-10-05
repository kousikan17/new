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
      .then((res) => {
        const pages = res.data.data || [];
        const contactPage = pages.find(p => p.slug === 'contact');
        setContent(contactPage?.content || null);
      })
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

      <section className="relative overflow-hidden bg-spider-navy py-24 lg:py-40 text-center border-b border-spider-blue/20">
        <div className="container-page relative z-10 flex flex-col items-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-[12vw] sm:text-[10vw] lg:text-[8vw] font-bold text-spider-white uppercase leading-none tracking-tighter drop-shadow-[0_0_15px_rgba(0,168,255,0.5)]"
          >
            {content?.title || "CONTACT US"}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-8 max-w-xl text-lg text-spider-muted font-body uppercase tracking-widest font-semibold"
          >
            {content?.description || "Questions, collaboration ideas, or feedback"}
          </motion.p>
        </div>
      </section>

      <section className="container-page py-16 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-5">
          <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="lg:col-span-2 space-y-8">
            <div className="bg-spider-navy p-8 sm:p-10 border border-spider-blue/30 shadow-[0_0_20px_rgba(0,87,184,0.1)] rounded-2xl h-full">
              <h3 className="mb-8 font-display text-2xl font-bold uppercase tracking-tight text-spider-white">Get in Touch</h3>
              <ul className="space-y-6 text-spider-muted font-body">
                <li className="flex items-start gap-4">
                  <MapPin className="h-5 w-5 mt-1 text-spider-red shrink-0" />
                  <span className="leading-relaxed">
                    Department of Computer Science, CTUG Institute of Technology, Campus Road, City — 400001
                  </span>
                </li>
                <li className="flex items-center gap-4">
                  <Mail className="h-5 w-5 text-spider-red shrink-0" />
                  <a href="mailto:association@ctugassociation.org" className="hover:text-spider-blue-bright transition-colors">
                    association@ctugassociation.org
                  </a>
                </li>
                <li className="flex items-center gap-4">
                  <Phone className="h-5 w-5 text-spider-red shrink-0" />
                  <a href="tel:+910000000000" className="hover:text-spider-blue-bright transition-colors">
                    +91 00000 00000
                  </a>
                </li>
              </ul>
              
              <div className="mt-12 flex gap-4">
                {[Linkedin, Instagram, Github, Twitter].map((Icon, i) => (
                  <a key={i} href="#" aria-label="Social link" className="flex h-12 w-12 items-center justify-center rounded-full bg-spider-blue/10 text-spider-white border border-spider-blue/30 hover:bg-spider-blue hover:shadow-[0_0_15px_rgba(0,168,255,0.4)] transition-all">
                    <Icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.form
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            onSubmit={handleSubmit}
            className="bg-spider-navy lg:col-span-3 space-y-6 p-8 sm:p-12 border border-spider-blue/30 shadow-[0_0_30px_rgba(0,87,184,0.15)] rounded-2xl"
          >
            <h3 className="mb-8 font-display text-2xl font-bold uppercase tracking-tight text-spider-white">Send a Message</h3>
            
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="name">Name</label>
                <input id="name" name="name" value={form.name} onChange={handleChange} className="input" placeholder="Your name" required />
              </div>
              <div>
                <label className="label" htmlFor="email">Email</label>
                <input id="email" type="email" name="email" value={form.email} onChange={handleChange} className="input" placeholder="you@example.com" required />
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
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
              <textarea id="message" name="message" value={form.message} onChange={handleChange} rows={6} className="input resize-none" placeholder="Write your message..." required />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto mt-4">
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin mr-2" /> Sending...
                </>
              ) : (
                <>
                  Send Message <Send className="h-5 w-5 ml-2" />
                </>
              )}
            </button>
          </motion.form>
        </div>
      </section>
    </>
  );
}
