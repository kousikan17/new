import { useState, useEffect } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Cpu, ArrowRight, Sparkles } from "lucide-react";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Events", to: "/events" },
  { label: "Activities", to: "/activities" },
  { label: "Team", to: "/team" },
  { label: "Achievements", to: "/achievements" },
  { label: "Gallery", to: "/gallery" },
  { label: "Contact", to: "/contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`sticky top-0 z-[1000] transition-all duration-300 border-b ${
        scrolled
          ? "bg-[#5B4632]/96 backdrop-blur-md border-[#4A3827] shadow-[0_10px_30px_-10px_rgba(41,35,29,0.35)] py-2.5"
          : "bg-[#5B4632] border-[#4A3827]/70 py-3.5"
      }`}
    >
      <nav className="container-page flex items-center justify-between gap-4" aria-label="Main navigation">
        <Link to="/" className="group flex items-center gap-3 shrink-0">
          <span className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#F4D9A0]/45 bg-[#4A3827] text-[#F4D9A0] transition-colors duration-200 group-hover:border-[#C8792C] group-hover:bg-[#3F2F20]">
            <Cpu className="h-5 w-5" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-lg font-bold tracking-tight text-[#FFFFFF]">
              CTUG <span className="text-[#F4D9A0]">Association</span>
            </span>
            <span className="text-[11px] font-medium tracking-wider text-[#F4D9A0]/85">
              CTUG Institute of Technology
            </span>
          </span>
        </Link>

        <div className="hidden xl:flex items-center gap-1 rounded-full border border-[#F4D9A0]/20 bg-[#4A3827]/70 px-2 py-1">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) =>
                `relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? "text-[#5B4632] font-semibold"
                    : "text-[#FFFAF2]/90 hover:text-[#F4D9A0] hover:bg-[#5B4632]/80"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="relative z-10">{link.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      className="absolute inset-0 rounded-full bg-[#F4D9A0] shadow-sm"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        <div className="hidden xl:flex items-center gap-3 shrink-0">
          <Link to="/events" className="btn btn-primary px-6 py-2.5 text-sm">
            <Sparkles className="h-4 w-4" />
            Explore Events
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <button
          type="button"
          className="xl:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-[#F4D9A0]/35 bg-[#4A3827] text-[#FFFAF2] transition-colors hover:border-[#C8792C] hover:text-[#F4D9A0]"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="xl:hidden overflow-hidden border-t border-[#4A3827] bg-[#5B4632]"
          >
            <div className="container-page flex flex-col gap-1.5 py-4">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === "/"}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-[#F4D9A0] text-[#5B4632] font-semibold"
                        : "text-[#FFFAF2]/90 hover:bg-[#4A3827] hover:text-[#F4D9A0]"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{link.label}</span>
                      {isActive && <span className="h-2 w-2 rounded-full bg-[#C8792C]" />}
                    </>
                  )}
                </NavLink>
              ))}
              <Link
                to="/events"
                onClick={() => setOpen(false)}
                className="btn btn-primary mt-3 w-full justify-center py-3"
              >
                <Sparkles className="h-4 w-4" />
                Explore Events
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
