import { Link } from "react-router-dom";
import { Cpu, MapPin, Mail, Phone, Linkedin, Instagram, Github, Twitter, ArrowRight } from "lucide-react";

const quickLinks = [
  { label: "About Us", to: "/about" },
  { label: "Events", to: "/events" },
  { label: "Activities", to: "/activities" },
  { label: "Team", to: "/team" },
  { label: "Achievements", to: "/achievements" },
  { label: "Gallery", to: "/gallery" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative bg-ink-950 text-slate-400 border-t border-white/8 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-grid-overlay bg-[size:36px_36px] opacity-40" />
      <div className="container-page relative grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-electric-500/15 text-electric-400 ring-1 ring-electric-500/30">
              <Cpu className="h-5 w-5" />
            </span>
            <span className="font-display font-bold text-slate-50 text-lg">CTUG Association</span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            The official technical association of CTUG Institute of Technology, building student skills through
            workshops, hackathons, and industry engagement.
          </p>
          <div className="mt-5 flex gap-3">
            {[Linkedin, Instagram, Github, Twitter].map((Icon, i) => (
              <a
                key={i}
                href="#"
                aria-label="Social link"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-slate-400 hover:bg-electric-500 hover:text-white transition-colors"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-200">Quick Links</h4>
          <ul className="space-y-2.5 text-sm">
            {quickLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-slate-400 hover:text-electric-300 transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-200">Contact</h4>
          <ul className="space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-gold-400" />
              Department of Computer Science, CTUG Institute of Technology, Campus Road, City — 400001
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-gold-400" />
              <a href="mailto:association@ctugassociation.org" className="hover:text-electric-300">
                association@ctugassociation.org
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-gold-400" />
              <a href="tel:+910000000000" className="hover:text-electric-300">
                +91 00000 00000
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-200">Stay Updated</h4>
          <p className="text-sm text-slate-400 mb-4">
            Follow our events page for the latest workshops, hackathons and seminars.
          </p>
          <Link to="/events" className="btn-primary w-full">
            Explore Events <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="relative border-t border-white/8">
        <div className="container-page flex flex-col sm:flex-row items-center justify-between gap-2 py-5 text-xs text-slate-500">
          <p>© {year} CTUG Association. All rights reserved.</p>
          <p>Built by students, for students.</p>
        </div>
      </div>
    </footer>
  );
}
