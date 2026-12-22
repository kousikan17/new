import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Compass, Cpu, Code2, Sparkles, Terminal, Zap, Layers } from "lucide-react";
import Button from "./Button";
import { CosmicGrid, OrbitalRings } from "./CosmicBackdrop";
import CountdownTimer from "./CountdownTimer";

export default function Hero({ title, description, buttonText, buttonUrl, nextEvent }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="bg-mocha-hero relative overflow-hidden border-b border-[#4A3827] pt-16 pb-24 sm:pt-24 sm:pb-28 lg:min-h-[82vh] lg:flex lg:items-center">
      <CosmicGrid className="opacity-20" />
      <OrbitalRings className="opacity-15" />

      <div className="container-page relative z-10 grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left column: Typography & CTAs */}
        <div className="lg:col-span-7 text-center lg:text-left">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#F4D9A0]/40 bg-[#4A3827] px-4 py-1.5"
          >
            <span className="flex h-2 w-2 rounded-full bg-[#C8792C]" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F4D9A0]">
              CTUG Institute of Technology
            </span>
          </motion.div>

          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.45 }}
            className="font-display text-4xl font-bold leading-[1.06] tracking-tight text-[#FFFFFF] sm:text-6xl lg:text-7xl"
          >
            {title && title !== "Welcome to CTUG Association" ? (
              title
            ) : (
              <>
                WHERE <span className="text-[#F4D9A0]">CODE</span> MEETS{" "}
                <span className="text-[#F4D9A0]">CREATIVITY</span>
              </>
            )}
          </motion.h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#FFFAF2]/85 sm:text-lg lg:mx-0"
          >
            {description && description !== "Join us to build, learn, and grow together."
              ? description
              : "Explore technology, build innovative ideas, collaborate with creators and shape the future through CTUG."}
          </motion.p>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14 }}
            className="mt-9 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start"
          >
            <Button to={buttonUrl || "/events"} variant="primary" className="w-full sm:w-auto px-8 py-4">
              {buttonText || "EXPLORE EVENTS"}
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button to="/about" variant="outline-light" className="w-full sm:w-auto px-8 py-4">
              <Compass className="h-4 w-4 text-[#F4D9A0]" />
              DISCOVER CTUG
            </Button>
          </motion.div>

          {/* Optional live next-event countdown if a real future event exists */}
          {nextEvent && nextEvent.date && new Date(nextEvent.date) > new Date() && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="mt-10 inline-flex flex-col gap-3 rounded-2xl border border-[#F4D9A0]/35 bg-[#4A3827] p-4 sm:flex-row sm:items-center sm:gap-6"
            >
              <div className="text-left">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F4D9A0]">
                  <Sparkles className="h-3.5 w-3.5" /> Next Upcoming Event
                </span>
                <p className="font-display mt-0.5 text-base font-bold text-[#FFFFFF] truncate max-w-[220px]">
                  {nextEvent.title}
                </p>
              </div>
              <CountdownTimer targetDate={nextEvent.date} compact variant="dark" />
            </motion.div>
          )}
        </div>

        {/* Right column: Academic Tech Core Emblem */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.12 }}
          className="relative mx-auto w-full max-w-[440px] lg:col-span-5 lg:max-w-none"
        >
          <div className="relative aspect-square w-full max-w-[440px] mx-auto">
            <svg
              viewBox="0 0 440 440"
              className="relative z-10 h-full w-full"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle cx="220" cy="220" r="185" stroke="#F4D9A0" strokeWidth="1.2" strokeDasharray="8 8" opacity="0.35" />
              <circle cx="220" cy="220" r="145" stroke="#E8DCC8" strokeWidth="1.2" opacity="0.25" />
              <circle cx="220" cy="220" r="105" stroke="#C8792C" strokeWidth="1.5" strokeDasharray="16 6" opacity="0.6" />
              <circle cx="220" cy="220" r="66" fill="#4A3827" stroke="#F4D9A0" strokeWidth="2" />

              <polygon
                points="220,174 260,197 260,243 220,266 180,243 180,197"
                fill="#5B4632"
                stroke="#F4D9A0"
                strokeWidth="1.5"
              />
              <line x1="220" y1="35" x2="220" y2="115" stroke="#F4D9A0" strokeWidth="1.2" strokeOpacity="0.4" />
              <line x1="220" y1="325" x2="220" y2="405" stroke="#F4D9A0" strokeWidth="1.2" strokeOpacity="0.4" />
              <line x1="35" y1="220" x2="115" y2="220" stroke="#F4D9A0" strokeWidth="1.2" strokeOpacity="0.4" />
              <line x1="325" y1="220" x2="405" y2="220" stroke="#F4D9A0" strokeWidth="1.2" strokeOpacity="0.4" />

              <circle cx="220" cy="35" r="5" fill="#F4D9A0" />
              <circle cx="370" cy="130" r="5" fill="#C8792C" />
              <circle cx="350" cy="330" r="5" fill="#F4D9A0" />
              <circle cx="80" cy="310" r="5" fill="#C8792C" />
              <circle cx="90" cy="110" r="5" fill="#F4D9A0" />
            </svg>

            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
              <div className="flex flex-col items-center justify-center text-center">
                <Cpu className="h-9 w-9 text-[#F4D9A0]" />
                <span className="font-display mt-1 text-xs font-bold tracking-[0.22em] text-[#FFFFFF]">CTUG</span>
              </div>
            </div>

            <div className="absolute top-6 left-2 sm:left-4 z-20 flex items-center gap-2.5 rounded-2xl border border-[#F4D9A0]/35 bg-[#4A3827] px-3.5 py-2.5 shadow-lg">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F4D9A0] text-[#5B4632]">
                <Code2 className="h-4 w-4" />
              </span>
              <div>
                <p className="font-display text-xs font-bold text-[#FFFFFF]">Build & Ship</p>
                <p className="text-[11px] text-[#F4D9A0]/90">Hackathons & Labs</p>
              </div>
            </div>

            <div className="absolute bottom-8 right-2 sm:right-4 z-20 flex items-center gap-2.5 rounded-2xl border border-[#F4D9A0]/35 bg-[#4A3827] px-3.5 py-2.5 shadow-lg">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C8792C] text-[#29231D]">
                <Terminal className="h-4 w-4" />
              </span>
              <div>
                <p className="font-display text-xs font-bold text-[#FFFFFF]">Tech Workshops</p>
                <p className="text-[11px] text-[#F4D9A0]/90">Hands-on Engineering</p>
              </div>
            </div>

            <div className="hidden sm:flex absolute top-1/2 -right-3 -translate-y-1/2 z-20 items-center gap-2 rounded-xl border border-[#F4D9A0]/35 bg-[#4A3827] px-3 py-2 shadow-lg">
              <Zap className="h-4 w-4 text-[#F4D9A0]" />
              <span className="text-xs font-semibold text-[#FFFFFF]">Innovation Hub</span>
            </div>

            <div className="hidden sm:flex absolute bottom-16 left-0 z-20 items-center gap-2 rounded-xl border border-[#F4D9A0]/35 bg-[#4A3827] px-3 py-2 shadow-lg">
              <Layers className="h-4 w-4 text-[#F4D9A0]" />
              <span className="text-xs font-semibold text-[#FFFFFF]">Peer Community</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
