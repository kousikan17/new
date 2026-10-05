import { useState, useEffect } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Home, Calendar, Activity, Users, Menu, X, ArrowRight } from "lucide-react";
import { WebBackground, WebCorner } from "./SpiderWebs";

const DESKTOP_LINKS = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Events", to: "/events" },
  { label: "Activities", to: "/activities" },
  { label: "Team", to: "/team" },
  { label: "Achievements", to: "/achievements" },
  { label: "Gallery", to: "/gallery" },
  { label: "Contact", to: "/contact" },
];

const MOBILE_LINKS = [
  { label: "Home", to: "/", icon: Home },
  { label: "Events", to: "/events", icon: Calendar },
  { label: "Activities", to: "/activities", icon: Activity },
  { label: "Team", to: "/team", icon: Users },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <>
      {/* Desktop Header */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 border-b hidden xl:block ${
          scrolled ? "bg-spider-navy/90 backdrop-blur-md border-spider-blue/30 shadow-[0_4px_30px_rgba(0,0,0,0.5)]" : "bg-spider-navy/50 backdrop-blur-sm border-transparent"
        }`}
      >
        <nav className="container-page flex items-center justify-between py-4 relative overflow-hidden">
          {scrolled && <WebBackground className="opacity-[0.02]" />}
          <Link to="/" className="flex items-center gap-3 shrink-0 relative z-10">
            <span className="font-display font-bold text-spider-white text-2xl tracking-wide uppercase italic flex items-center">
              CTUG <span className="text-spider-red ml-2 drop-shadow-[0_0_10px_rgba(225,6,0,0.5)]">Assoc.</span>
            </span>
          </Link>

          <div className="flex items-center gap-2 relative z-10">
            {DESKTOP_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  `px-3 py-2 text-sm font-semibold tracking-wider uppercase transition-colors rounded-full ${
                    isActive ? "text-spider-blue-bright drop-shadow-[0_0_8px_rgba(0,168,255,0.6)]" : "text-spider-light-gray hover:text-spider-white"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="relative z-10">
            <Link to="/events" className="btn-outline px-6 py-2.5 text-xs">
              Explore Events <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </div>
        </nav>
      </header>

      {/* Mobile Top Branding (Optional, just to not have an empty top) */}
      <div className="xl:hidden flex items-center justify-between p-5 sticky top-0 z-40 bg-spider-navy/90 backdrop-blur border-b border-spider-blue/20">
        <span className="font-display font-bold text-spider-white text-2xl tracking-wide uppercase italic">
          CTUG <span className="text-spider-red drop-shadow-[0_0_10px_rgba(225,6,0,0.5)]">Assoc.</span>
        </span>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="xl:hidden fixed bottom-0 inset-x-0 z-50 bg-spider-navy border-t border-spider-blue/30 pb-safe shadow-[0_-10px_40px_rgba(0,0,0,0.8)]">
        <div className="flex items-center justify-around px-2 py-3">
          {MOBILE_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 p-2 ${
                  isActive ? "text-spider-blue-bright drop-shadow-[0_0_8px_rgba(0,168,255,0.6)]" : "text-spider-muted hover:text-spider-white"
                }`
              }
            >
              <link.icon className="h-6 w-6" strokeWidth={1.5} />
              <span className="text-[10px] font-semibold uppercase tracking-wider">{link.label}</span>
            </NavLink>
          ))}
          <button
            onClick={() => setOpen(true)}
            className="flex flex-col items-center gap-1 p-2 text-spider-muted hover:text-spider-white"
          >
            <Menu className="h-6 w-6" strokeWidth={1.5} />
            <span className="text-[10px] font-semibold uppercase tracking-wider">Menu</span>
          </button>
        </div>
      </nav>

      {/* Mobile Full Screen Menu Overlay */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[60] bg-spider-black flex flex-col overflow-hidden"
          >
            <WebBackground />
            <WebCorner className="top-0 right-0 text-spider-red" />
            <div className="flex items-center justify-between p-5 border-b border-spider-blue/20 relative z-10">
              <span className="font-display font-bold text-spider-white text-2xl tracking-wide uppercase italic">Menu</span>
              <button onClick={() => setOpen(false)} className="p-2 text-spider-white hover:text-spider-red transition-colors">
                <X className="h-8 w-8" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 relative z-10">
              {DESKTOP_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === "/"}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `font-display text-4xl uppercase tracking-tight italic ${
                      isActive ? "text-spider-blue-bright drop-shadow-[0_0_10px_rgba(0,168,255,0.5)]" : "text-spider-white"
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="mt-8">
                <Link to="/events" onClick={() => setOpen(false)} className="btn-primary w-full">
                  Explore Events <ArrowRight className="h-5 w-5 ml-2" />
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
