import { Link } from "react-router-dom";
import { Cpu, MapPin, Mail, Phone, Linkedin, Instagram, Github, Twitter, ArrowRight } from "lucide-react";

const quickLinks = [
  { label: "Home", to: "/" },
  { label: "About Us", to: "/about" },
  { label: "Events", to: "/events" },
  { label: "Activities", to: "/activities" },
  { label: "Team", to: "/team" },
  { label: "Achievements", to: "/achievements" },
];

const resourceLinks = [
  { label: "Event Gallery", to: "/gallery" },
  { label: "Contact & Support", to: "/contact" },
  { label: "Upcoming Hackathons", to: "/events" },
  { label: "Technical Workshops", to: "/activities" },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-[#4A3827] bg-[#5B4632] text-[#FFFAF2]/85">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-[#C8792C]"
      />

      <div className="container-page relative z-10 grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-4">
          <Link to="/" className="inline-flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#F4D9A0]/45 bg-[#4A3827] text-[#F4D9A0]">
              <Cpu className="h-5 w-5" />
            </span>
            <div>
              <span className="font-display block text-xl font-bold tracking-tight text-[#FFFFFF]">
                CTUG <span className="text-[#F4D9A0]">Association</span>
              </span>
              <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#F4D9A0]/85">
                Where Code Meets Creativity
              </span>
            </div>
          </Link>

          <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#FFFAF2]/80">
            The official technical association of CTUG Institute of Technology, empowering student innovators through
            workshops, hackathons, engineering challenges, and industry collaboration.
          </p>

          <div className="mt-6 flex items-center gap-3">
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
                aria-label={`${label} — CTUG Association`}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F4D9A0]/30 bg-[#4A3827] text-[#F4D9A0] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C8792C] hover:bg-[#C8792C] hover:text-[#29231D]"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <h4 className="font-display mb-5 text-sm font-bold uppercase tracking-[0.16em] text-[#F4D9A0]" style={{ color: "#F4D9A0" }}>
            Navigation
          </h4>
          <ul className="space-y-3 text-sm">
            {quickLinks.map((l) => (
              <li key={l.label}>
                <Link to={l.to} className="text-[#FFFAF2]/85 transition-colors hover:text-[#F4D9A0]">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h4 className="font-display mb-5 text-sm font-bold uppercase tracking-[0.16em] text-[#F4D9A0]" style={{ color: "#F4D9A0" }}>
            Resources
          </h4>
          <ul className="space-y-3 text-sm">
            {resourceLinks.map((l) => (
              <li key={l.label}>
                <Link to={l.to} className="text-[#FFFAF2]/85 transition-colors hover:text-[#F4D9A0]">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3">
          <h4 className="font-display mb-5 text-sm font-bold uppercase tracking-[0.16em] text-[#F4D9A0]" style={{ color: "#F4D9A0" }}>
            Connect
          </h4>
          <ul className="space-y-3.5 text-sm text-[#FFFAF2]/85">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F4D9A0]" />
              <span className="leading-relaxed">
                Department of Computer Science, CTUG Institute of Technology, Campus Road, City — 400001
              </span>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-4 w-4 shrink-0 text-[#F4D9A0]" />
              <a href="mailto:association@ctugassociation.org" className="transition-colors hover:text-[#F4D9A0]">
                association@ctugassociation.org
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-4 w-4 shrink-0 text-[#F4D9A0]" />
              <a href="tel:+910000000000" className="transition-colors hover:text-[#F4D9A0]">
                +91 00000 00000
              </a>
            </li>
          </ul>
          <Link to="/events" className="btn btn-primary mt-6 w-full py-2.5 text-xs">
            Explore Events <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="relative z-10 border-t border-[#4A3827] bg-[#493727]">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-6 text-xs text-[#FFFAF2]/80 sm:flex-row">
          <p>© {year} CTUG Association. All rights reserved.</p>
          <p className="font-medium text-[#F4D9A0]">CTUG Institute of Technology — Where Code Meets Creativity.</p>
        </div>
      </div>
    </footer>
  );
}
