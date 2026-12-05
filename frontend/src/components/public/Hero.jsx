import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Compass, Cpu, Code2, Sparkles, Terminal, Zap, Layers } from "lucide-react";
import Button from "./Button";
import { CosmicGrid, OrbitalRings, AmbientGlow } from "./CosmicBackdrop";
import CountdownTimer from "./CountdownTimer";

export default function Hero({ title, description, buttonText, buttonUrl, nextEvent }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-nexus-gradient pt-16 pb-20 sm:pt-24 sm:pb-28 lg:min-h-[88vh] lg:flex lg:items-center">
      {/* Cosmic atmospheric layers */}
      <CosmicGrid />
      <OrbitalRings className="opacity-25" />
      <AmbientGlow color="purple" className="-top-24 -left-24 h-[460px] w-[460px] opacity-35" />
      <AmbientGlow color="cyan" className="top-1/3 right-0 h-[420px] w-[420px] translate-x-1/4 opacity-20" />
      <AmbientGlow color="pink" className="bottom-0 left-1/3 h-[340px] w-[340px] opacity-15" />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0B0930] to-transparent" />

      <div className="container-page relative z-10 grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left column: Typography & CTAs */}
        <div className="lg:col-span-7 text-center lg:text-left">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#5C49C6]/50 bg-[#1A1A64]/70 px-4 py-1.5 backdrop-blur-md shadow-[0_0_24px_rgba(92,73,198,0.28)]"
          >
            <span className="flex h-2 w-2 rounded-full bg-[#22D3EE] shadow-[0_0_8px_#22D3EE]" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F8FAFC]">
              CTUG Institute of Technology
            </span>
          </motion.div>

          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-4xl font-bold leading-[1.02] tracking-tight text-[#F8FAFC] sm:text-6xl lg:text-7xl"
          >
            {title && title !== "Welcome to CTUG Association" ? (
              title
            ) : (
              <>
                WHERE{" "}
                <span className="bg-gradient-to-r from-[#22D3EE] via-[#F8FAFC] to-[#5C49C6] bg-clip-text text-transparent">
                  CODE
                </span>{" "}
                MEETS{" "}
                <span className="bg-gradient-to-r from-[#5C49C6] via-[#F43F75] to-[#22D3EE] bg-clip-text text-transparent">
                  CREATIVITY
                </span>
              </>
            )}
          </motion.h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#A1A1B5] sm:text-lg lg:mx-0"
          >
            {description && description !== "Join us to build, learn, and grow together."
              ? description
              : "Explore technology, build innovative ideas, collaborate with creators and shape the future through CTUG."}
          </motion.p>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18 }}
            className="mt-9 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start"
          >
            <Button to={buttonUrl || "/events"} variant="pink" className="w-full sm:w-auto px-8 py-4">
              {buttonText || "EXPLORE EVENTS"}
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button to="/about" variant="outline" className="w-full sm:w-auto px-8 py-4">
              <Compass className="h-4 w-4 text-[#22D3EE]" />
              DISCOVER CTUG
            </Button>
          </motion.div>

          {/* Optional live next-event countdown if a real future event exists */}
          {nextEvent && nextEvent.date && new Date(nextEvent.date) > new Date() && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.42 }}
              className="mt-10 inline-flex flex-col gap-3 rounded-2xl border border-[#5C49C6]/40 bg-[#0B0930]/75 p-4 backdrop-blur-md sm:flex-row sm:items-center sm:gap-6"
            >
              <div className="text-left">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#22D3EE]">
                  <Sparkles className="h-3.5 w-3.5" /> Next Upcoming Event
                </span>
                <p className="font-display mt-0.5 text-base font-bold text-[#F8FAFC] truncate max-w-[220px]">
                  {nextEvent.title}
                </p>
              </div>
              <CountdownTimer targetDate={nextEvent.date} compact />
            </motion.div>
          )}
        </div>

        {/* Right column: Futuristic Tech Core Illustration */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto w-full max-w-[480px] lg:col-span-5 lg:max-w-none"
        >
          <div className="relative aspect-square w-full max-w-[470px] mx-auto">
            {/* Ambient core aura */}
            <div className="absolute inset-8 rounded-full bg-gradient-to-tr from-[#5C49C6]/35 via-[#2C2A89]/30 to-[#22D3EE]/25 blur-3xl" />

            {/* Futuristic SVG Tech Network & Orbital Core */}
            <svg
              viewBox="0 0 440 440"
              className="relative z-10 h-full w-full drop-shadow-[0_0_32px_rgba(34,211,238,0.18)]"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="hero-core-ring" x1="0" y1="0" x2="440" y2="440" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#22D3EE" />
                  <stop offset="50%" stopColor="#5C49C6" />
                  <stop offset="100%" stopColor="#F43F75" />
                </linearGradient>
                <radialGradient id="hero-core-glow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.45" />
                  <stop offset="55%" stopColor="#5C49C6" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#0B0930" stopOpacity="0" />
                </radialGradient>
              </defs>

              <circle cx="220" cy="220" r="190" fill="url(#hero-core-glow)" />
              <circle cx="220" cy="220" r="185" stroke="url(#hero-core-ring)" strokeWidth="1.2" strokeDasharray="8 8" opacity="0.65" />
              <circle cx="220" cy="220" r="145" stroke="#5C49C6" strokeWidth="1.5" opacity="0.7" />
              <circle cx="220" cy="220" r="105" stroke="#22D3EE" strokeWidth="1.25" strokeDasharray="16 6" opacity="0.8" />
              <circle cx="220" cy="220" r="64" fill="#1A1A64" fillOpacity="0.85" stroke="#22D3EE" strokeWidth="2" />

              {/* Geometric Hex Core */}
              <polygon
                points="220,174 260,197 260,243 220,266 180,243 180,197"
                fill="#2C2A89"
                fillOpacity="0.65"
                stroke="#22D3EE"
                strokeWidth="1.75"
              />
              {/* Tech Network Connectors */}
              <line x1="220" y1="35" x2="220" y2="115" stroke="#22D3EE" strokeWidth="1.2" strokeOpacity="0.65" />
              <line x1="220" y1="325" x2="220" y2="405" stroke="#5C49C6" strokeWidth="1.2" strokeOpacity="0.65" />
              <line x1="35" y1="220" x2="115" y2="220" stroke="#5C49C6" strokeWidth="1.2" strokeOpacity="0.65" />
              <line x1="325" y1="220" x2="405" y2="220" stroke="#22D3EE" strokeWidth="1.2" strokeOpacity="0.65" />

              {/* Orbital Nodes */}
              <circle cx="220" cy="35" r="5" fill="#22D3EE" />
              <circle cx="370" cy="130" r="5" fill="#F43F75" />
              <circle cx="350" cy="330" r="5" fill="#22D3EE" />
              <circle cx="80" cy="310" r="5" fill="#5C49C6" />
              <circle cx="90" cy="110" r="5" fill="#22D3EE" />
            </svg>

            {/* Center emblem */}
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
              <div className="flex flex-col items-center justify-center text-center">
                <Cpu className="h-9 w-9 text-[#22D3EE] drop-shadow-[0_0_12px_rgba(34,211,238,0.7)]" />
                <span className="font-display mt-1 text-xs font-bold tracking-[0.22em] text-[#F8FAFC]">CTUG</span>
              </div>
            </div>

            {/* Floating Tech Feature Badges */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-6 left-2 sm:left-4 z-20 flex items-center gap-2.5 rounded-2xl border border-[#5C49C6]/50 bg-[#1A1A64]/85 px-3.5 py-2.5 backdrop-blur-md shadow-[0_12px_28px_rgba(11,9,48,0.75)]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#22D3EE]/15 text-[#22D3EE]">
                <Code2 className="h-4 w-4" />
              </span>
              <div>
                <p className="font-display text-xs font-bold text-[#F8FAFC]">Build & Ship</p>
                <p className="text-[11px] text-[#A1A1B5]">Hackathons & Labs</p>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
              className="absolute bottom-8 right-2 sm:right-4 z-20 flex items-center gap-2.5 rounded-2xl border border-[#F43F75]/45 bg-[#1A1A64]/85 px-3.5 py-2.5 backdrop-blur-md shadow-[0_12px_28px_rgba(11,9,48,0.75)]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F43F75]/20 text-[#F43F75]">
                <Terminal className="h-4 w-4" />
              </span>
              <div>
                <p className="font-display text-xs font-bold text-[#F8FAFC]">Tech Workshops</p>
                <p className="text-[11px] text-[#A1A1B5]">Hands-on Engineering</p>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 1.4 }}
              className="hidden sm:flex absolute top-1/2 -right-3 -translate-y-1/2 z-20 items-center gap-2 rounded-xl border border-[#22D3EE]/40 bg-[#0B0930]/90 px-3 py-2 backdrop-blur-md shadow-[0_10px_24px_rgba(11,9,48,0.75)]"
            >
              <Zap className="h-4 w-4 text-[#22D3EE]" />
              <span className="text-xs font-semibold text-[#F8FAFC]">Innovation Hub</span>
            </motion.div>

            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
              className="hidden sm:flex absolute bottom-16 left-0 z-20 items-center gap-2 rounded-xl border border-[#5C49C6]/50 bg-[#0B0930]/90 px-3 py-2 backdrop-blur-md shadow-[0_10px_24px_rgba(11,9,48,0.75)]"
            >
              <Layers className="h-4 w-4 text-[#5C49C6]" />
              <span className="text-xs font-semibold text-[#F8FAFC]">Peer Community</span>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
