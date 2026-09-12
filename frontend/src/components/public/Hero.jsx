import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Compass } from "lucide-react";
import Button from "./Button";

// A set of connected "nodes" describing an abstract network/circuit motif —
// original geometry, not a stock image or borrowed asset.
const NODES = [
  { x: 60, y: 70, r: 5 },
  { x: 200, y: 40, r: 7 },
  { x: 330, y: 110, r: 4 },
  { x: 150, y: 180, r: 6 },
  { x: 290, y: 230, r: 5 },
  { x: 60, y: 260, r: 4 },
  { x: 370, y: 320, r: 6 },
  { x: 190, y: 330, r: 4 },
];

const LINKS = [
  [0, 1], [1, 2], [1, 3], [3, 0], [3, 4], [4, 2], [3, 5], [4, 6], [3, 7], [7, 5],
];

const DEFAULT_DESCRIPTION =
  "CTUG Association is the technical student community of CTUG Institute of Technology — a place to " +
  "build real skills through workshops, hackathons and industry engagement, and to connect with peers " +
  "who care about shipping good work.";

export default function Hero({ title, description, buttonText, buttonUrl }) {
  return (
    <section className="relative overflow-hidden bg-ink-950 border-b border-white/8">
      <div className="pointer-events-none absolute inset-0 bg-grid-overlay bg-[size:40px_40px] opacity-[0.35] [mask-image:radial-gradient(ellipse_80%_60%_at_30%_0%,black,transparent)]" />
      <div className="pointer-events-none absolute -top-40 -left-32 h-[32rem] w-[32rem] rounded-full bg-electric-500/20 blur-[120px]" />
      <div className="pointer-events-none absolute top-1/3 right-0 h-96 w-96 rounded-full bg-gold-400/10 blur-[100px]" />

      <div className="container-page relative py-20 sm:py-28 lg:py-32">
        <div className="grid gap-16 lg:grid-cols-2 lg:items-center">
          <div className="max-w-xl">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-slate-300 backdrop-blur"
            >
              <Sparkles className="h-3.5 w-3.5 text-gold-400" /> CTUG • CTUG Institute of Technology
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] text-slate-50"
            >
              {title ? (
                title
              ) : (
                <>
                  Connect. Create.{" "}
                  <span className="bg-gradient-to-r from-electric-400 to-gold-400 bg-clip-text text-transparent">
                    Innovate.
                  </span>
                </>
              )}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-6 text-lg text-slate-400 leading-relaxed"
            >
              {description || DEFAULT_DESCRIPTION}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-10 flex flex-wrap gap-4"
            >
              <Button to={buttonUrl || "/events"} variant="primary">
                {buttonText || "Explore Events"} <ArrowRight className="h-4 w-4" />
              </Button>
              <Button to="/about" variant="outline-light">
                Discover CTUG <Compass className="h-4 w-4" />
              </Button>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="relative hidden lg:block"
            aria-hidden="true"
          >
            <div className="relative mx-auto flex h-[420px] w-full max-w-md items-center justify-center rounded-3xl border border-white/8 bg-white/[0.02] backdrop-blur-sm">
              <div className="absolute inset-0 rounded-3xl bg-grid-overlay bg-[size:28px_28px] opacity-30" />
              <svg viewBox="0 0 420 380" className="relative h-full w-full">
                <defs>
                  <linearGradient id="nodeGlow" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#3E63DD" />
                    <stop offset="100%" stopColor="#22D3EE" />
                  </linearGradient>
                </defs>
                {LINKS.map(([a, b], i) => (
                  <motion.line
                    key={i}
                    x1={NODES[a].x}
                    y1={NODES[a].y}
                    x2={NODES[b].x}
                    y2={NODES[b].y}
                    stroke="url(#nodeGlow)"
                    strokeOpacity="0.35"
                    strokeWidth="1"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.35 }}
                    transition={{ duration: 1.2, delay: 0.4 + i * 0.08, ease: "easeOut" }}
                  />
                ))}
                {NODES.map((n, i) => (
                  <motion.circle
                    key={i}
                    cx={n.x}
                    cy={n.y}
                    r={n.r}
                    fill="url(#nodeGlow)"
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.6 + i * 0.08 }}
                  >
                    <animate attributeName="opacity" values="1;0.6;1" dur={`${3 + i * 0.4}s`} repeatCount="indefinite" />
                  </motion.circle>
                ))}
              </svg>
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-8 right-8 flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-ink-800/80 text-gold-400 backdrop-blur"
              >
                <Sparkles className="h-5 w-5" />
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
