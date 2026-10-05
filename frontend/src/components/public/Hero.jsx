import { motion } from "framer-motion";
import { ArrowRight, Compass } from "lucide-react";
import Button from "./Button";
import { WebBackground, SpiderGlow } from "./SpiderWebs";

export default function Hero({ title, description, buttonText, buttonUrl }) {
  return (
    <section className="relative overflow-hidden bg-spider-navy min-h-[85vh] flex items-center">
      {/* Spider-man background graphics */}
      <WebBackground className="opacity-10" />
      <SpiderGlow color="red" className="top-1/4 left-0 w-[600px] h-[600px] -translate-x-1/2" />
      <SpiderGlow color="blue" className="top-1/3 right-0 w-[700px] h-[700px] translate-x-1/3" />
      
      <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-spider-black to-transparent" />
      <div className="absolute bottom-0 inset-x-0 h-64 bg-gradient-to-t from-spider-black to-transparent" />

      <div className="container-page relative py-20 z-10 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-block border border-spider-blue/30 rounded-full px-5 py-2 mb-10 bg-spider-black/50 backdrop-blur-sm shadow-[0_0_20px_rgba(0,168,255,0.2)]"
        >
          <span className="text-xs font-semibold tracking-[0.2em] text-spider-light-gray uppercase">
            CTUG Institute of Technology
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-[15vw] sm:text-[12vw] lg:text-[10vw] leading-[0.85] tracking-tighter text-spider-white uppercase italic"
        >
          {title ? (
            title
          ) : (
            <>
              CTUG<br />
              <span className="text-spider-red drop-shadow-[0_0_25px_rgba(225,6,0,0.5)]">ASSOCIATION</span>
            </>
          )}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-12 max-w-2xl text-lg sm:text-xl text-spider-muted leading-relaxed font-body"
        >
          {description ||
            "The technical association of CTUG Institute of Technology. A community built for engineering excellence, design thinking, and collaborative building."}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-12 flex flex-col sm:flex-row items-center gap-6"
        >
          <Button to={buttonUrl || "/events"} variant="primary">
            {buttonText || "Explore Events"} <ArrowRight className="h-5 w-5 ml-2" />
          </Button>
          <Button to="/about" variant="outline">
            Discover CTUG <Compass className="h-5 w-5 ml-2" />
          </Button>
        </motion.div>
      </div>
    </section>
  );
}
