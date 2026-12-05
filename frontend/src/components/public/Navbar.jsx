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
          ? "bg-[#0B0930]/88 backdrop-blur-xl border-[#5C49C6]/35 shadow-[0_12px_40px_-10px_rgba(11,9,48,0.85)] py-2.5"
          : "bg-[#0B0930]/55 backdrop-blur-md border-[#5C49C6]/15 py-3.5"
      }`}
    >
      <nav className="container-page flex items-center justify-between gap-4" aria-label="Main navigation">
        <Link to="/" className="group flex items-center gap-3 shrink-0">
          <span className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#5C49C6]/55 bg-gradient-to-br from-[#2C2A89] to-[#1A1A64] text-[#22D3EE] shadow-[0_0_20px_rgba(92,73,198,0.35)] transition-all duration-300 group-hover:border-[#22D3EE] group-hover:shadow-[0_0_24px_rgba(34,211,238,0.4)]">
            <Cpu className="h-5 w-5" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-lg font-bold tracking-tight text-[#F8FAFC]">
              CTUG <span className="text-[#22D3EE]">Association</span>
            </span>
            <span className="text-[11px] font-medium tracking-wider text-[#A1A1B5]">
              CTUG Institute of Technology
            </span>
          </span>
        </Link>

        <div className="hidden xl:flex items-center gap-1 rounded-full border border-[#5C49C6]/25 bg-[#1A1A64]/35 px-2 py-1 backdrop-blur-md">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) =>
                `relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? "text-[#22D3EE]"
                    : "text-[#A1A1B5] hover:text-[#F8FAFC] hover:bg-[#453AA4]/25"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="relative z-10">{link.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      className="absolute inset-0 rounded-full border border-[#22D3EE]/35 bg-[#2C2A89]/70 shadow-[0_0_16px_rgba(34,211,238,0.2)]"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-indicator"
                      className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-[#22D3EE] shadow-[0_0_10px_#22D3EE]"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        <div className="hidden xl:flex items-center gap-3 shrink-0">
          <Link to="/events" className="btn btn-pink px-6 py-2.5 text-sm">
            <Sparkles className="h-4 w-4" />
            Explore Events
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <button
          type="button"
          className="xl:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-[#5C49C6]/40 bg-[#1A1A64]/60 text-[#F8FAFC] transition-colors hover:border-[#22D3EE] hover:text-[#22D3EE]"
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
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="xl:hidden overflow-hidden border-t border-[#5C49C6]/30 bg-[#0B0930]/95 backdrop-blur-xl"
          >
            <div className="container-page flex flex-col gap-1.5 py-4">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === "/"}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                      isActive
                        ? "border border-[#22D3EE]/35 bg-[#2C2A89]/60 text-[#22D3EE] shadow-[0_0_15px_rgba(34,211,238,0.12)]"
                        : "text-[#A1A1B5] hover:bg-[#1A1A64]/50 hover:text-[#F8FAFC]"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span>{link.label}</span>
                      {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[#22D3EE] shadow-[0_0_8px_#22D3EE]" />}
                    </>
                  )}
                </NavLink>
              ))}
              <Link
                to="/events"
                onClick={() => setOpen(false)}
                className="btn btn-pink mt-3 w-full justify-center py-3"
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
