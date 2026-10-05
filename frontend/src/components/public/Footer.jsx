import { Link } from "react-router-dom";
import { Cpu, MapPin, Mail, Phone, Linkedin, Instagram, Github, Twitter, ArrowRight } from "lucide-react";
import { WebBackground, WebCorner } from "./SpiderWebs";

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
    <footer className="relative bg-spider-navy text-spider-muted border-t border-spider-blue/30 overflow-hidden shadow-[0_-20px_50px_rgba(0,87,184,0.1)]">
      <WebBackground className="opacity-[0.03]" />
      <WebCorner className="top-0 left-0 text-spider-blue" />
      <div className="container-page relative grid gap-16 py-20 lg:py-32 md:grid-cols-2 lg:grid-cols-4 z-10">
        <div className="md:col-span-2 lg:col-span-1">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-spider-blue/15 text-spider-blue-bright shadow-[0_0_15px_rgba(0,168,255,0.3)]">
              <Cpu className="h-6 w-6" />
            </span>
            <span className="font-display font-bold text-spider-white text-2xl uppercase tracking-tighter italic">CTUG</span>
          </Link>
          <p className="mt-6 text-base leading-relaxed font-body text-spider-muted">
            The official technical association of CTUG Institute of Technology, building student skills through
            workshops, hackathons, and industry engagement.
          </p>
          <div className="mt-8 flex gap-4">
            {[Linkedin, Instagram, Github, Twitter].map((Icon, i) => (
              <a
                key={i}
                href="#"
                aria-label="Social link"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-spider-black/50 text-spider-light-gray hover:bg-spider-red hover:text-spider-white hover:shadow-[0_0_15px_rgba(225,6,0,0.5)] transition-all border border-spider-blue/20"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="mb-6 font-display text-xl font-bold uppercase tracking-tight text-spider-white italic">Quick Links</h4>
          <ul className="space-y-4 text-base font-body">
            {quickLinks.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-spider-muted hover:text-spider-blue-bright transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-6 font-display text-xl font-bold uppercase tracking-tight text-spider-white italic">Contact</h4>
          <ul className="space-y-4 text-base font-body text-spider-muted">
            <li className="flex items-start gap-4">
              <MapPin className="h-5 w-5 mt-1 shrink-0 text-spider-red drop-shadow-[0_0_5px_rgba(225,6,0,0.5)]" />
              <span className="leading-relaxed">Department of Computer Science, CTUG Institute of Technology, Campus Road, City — 400001</span>
            </li>
            <li className="flex items-center gap-4">
              <Mail className="h-5 w-5 shrink-0 text-spider-blue-bright drop-shadow-[0_0_5px_rgba(0,168,255,0.5)]" />
              <a href="mailto:association@ctugassociation.org" className="hover:text-spider-blue-bright transition-colors">
                association@ctugassociation.org
              </a>
            </li>
            <li className="flex items-center gap-4">
              <Phone className="h-5 w-5 shrink-0 text-spider-blue-bright drop-shadow-[0_0_5px_rgba(0,168,255,0.5)]" />
              <a href="tel:+910000000000" className="hover:text-spider-blue-bright transition-colors">
                +91 00000 00000
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-6 font-display text-xl font-bold uppercase tracking-tight text-spider-white italic">Stay Updated</h4>
          <p className="text-base text-spider-muted mb-8 font-body">
            Follow our events page for the latest workshops, hackathons and seminars.
          </p>
          <Link to="/events" className="btn-primary w-full">
            Explore Events <ArrowRight className="h-5 w-5 ml-2" />
          </Link>
        </div>
      </div>

      <div className="relative border-t border-spider-blue/20 bg-spider-black">
        <div className="container-page flex flex-col sm:flex-row items-center justify-between gap-4 py-8 text-sm font-semibold uppercase tracking-widest text-spider-light-gray/50">
          <p>© {year} CTUG Association. All rights reserved.</p>
          <p>Built by students, for students.</p>
        </div>
      </div>
    </footer>
  );
}
