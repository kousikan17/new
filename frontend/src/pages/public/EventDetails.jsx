import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowLeft, Sparkles } from "lucide-react";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import SEO from "../../components/public/SEO";
import EventCard from "../../components/public/EventCard";
import { publicApi, resolveImageUrl } from "../../services/api";
import { WebBackground, SpiderGlow, WebCorner } from "../../components/public/SpiderWebs";

import EventSectionNav from "../../components/public/EventSectionNav";

export default function EventDetails() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeSection, setActiveSection] = useState("overview");
  const [welcomeProgress, setWelcomeProgress] = useState(0);
  const welcomeRef = useRef(null);
  const scrollAnimationRef = useRef(null);
  const requestedSlugRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const load = (force = false) => {
    if (!force && requestedSlugRef.current === slug) return;
    requestedSlugRef.current = slug;
    setLoading(true);
    setError(null);
    publicApi
      .getParentEvent(slug)
      .then((res) => setEvent(res.data?.data))
      .catch(() => {
        requestedSlugRef.current = null;
        setError("This event could not be found.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, [slug]);

  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    let frameId;
    const updateProgress = () => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        const heroHeight = welcomeRef.current?.offsetHeight || window.innerHeight;
        setWelcomeProgress(Math.min(1, Math.max(0, window.scrollY / heroHeight)));
      });
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [prefersReducedMotion]);

  const sections = [
    { id: "overview", label: "Overview" },
    ...(event?.children?.length ? [{ id: "events", label: "Events" }] : []),
  ];

  const scrollToTarget = (section) => {
    const target = Math.max(0, section.getBoundingClientRect().top + window.scrollY - 155);
    const start = window.scrollY;
    const distance = target - start;
    if (Math.abs(distance) < 1 || prefersReducedMotion) {
      window.scrollTo(0, target);
      return;
    }

    cancelAnimationFrame(scrollAnimationRef.current);
    const previousScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "auto";
    const startedAt = performance.now();
    const duration = 450;
    const animate = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      window.scrollTo(0, start + distance * eased);
      if (progress < 1) {
        scrollAnimationRef.current = requestAnimationFrame(animate);
      } else {
        document.documentElement.style.scrollBehavior = previousScrollBehavior;
      }
    };
    scrollAnimationRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    if (!event) return;

    const sectionElements = sections
      .map(({ id }) => document.getElementById(`event-${id}`))
      .filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.boundingClientRect.top - a.boundingClientRect.top);
        if (visible[0]) setActiveSection(visible[0].target.id.replace("event-", ""));
      },
      { rootMargin: "-150px 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    sectionElements.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [event, sections.length]);

  useEffect(() => {
    if (!event || !window.location.hash) return;
    const id = window.location.hash.slice(1);
    if (!sections.some((section) => section.id === id)) return;
    requestAnimationFrame(() => {
      const section = document.getElementById(`event-${id}`);
      if (!section) return;
      scrollToTarget(section);
    });
  }, [event, sections.length, prefersReducedMotion]);

  const scrollToSection = (sectionId) => {
    const section = document.getElementById(`event-${sectionId}`);
    if (!section) return;
    window.history.replaceState(null, "", `${window.location.pathname}#${sectionId}`);
    setActiveSection(sectionId);
    scrollToTarget(section);
  };

  if (loading) return <Loader label="Loading event..." />;
  if (error || !event) return <ErrorState message={error || "Event not found."} onRetry={load} />;

  // Parent events don't have these, but we can compute stats from children
  const totalEvents = event.children ? event.children.length : 0;

  const childGroups = {};
  if (event.children && event.children.length > 0) {
    event.children.forEach(child => {
      const catName = child.event_category?.name || "Other";
      if (!childGroups[catName]) childGroups[catName] = [];
      childGroups[catName].push(child);
    });
  }

  return (
    <>
      <SEO title={event.title} description={`Events for ${event.title}`} />

      <motion.section
        ref={welcomeRef}
        style={prefersReducedMotion ? undefined : { opacity: 1 - welcomeProgress, transform: `translateY(${-70 * welcomeProgress}px)` }}
        className="relative flex min-h-[calc(100svh-69px)] items-center overflow-hidden bg-spider-navy will-change-transform lg:min-h-[calc(100svh-73px)]"
      >
        <WebBackground />
        <SpiderGlow color="blue" className="top-1/4 left-1/4 w-[500px] h-[500px]" />
        
        {event.image ? (
          <img src={resolveImageUrl(event.image)} alt={event.title} className="absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-luminosity" />
        ) : (
          <div className="absolute inset-0 bg-spider-black/20" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-spider-navy via-spider-navy/40 to-transparent" />
        
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="container-page relative flex w-full flex-col justify-center py-20 z-10"
        >
          <Link to="/events" className="mb-6 inline-flex w-fit items-center gap-2 text-sm font-semibold tracking-wide uppercase text-spider-muted hover:text-spider-white transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back to events
          </Link>
          <div className="mb-6 flex items-center gap-3 text-spider-red drop-shadow-[0_0_8px_rgba(225,6,0,0.6)]">
            <Sparkles className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-[0.3em]">CTUG Events</span>
          </div>
          <p className="mb-5 max-w-xl text-sm font-semibold uppercase tracking-[0.25em] text-spider-muted">Welcome to</p>
          <h1 className="max-w-5xl font-display text-[15vw] font-bold uppercase leading-[0.84] tracking-tighter text-spider-white drop-shadow-[0_0_24px_rgba(0,168,255,0.2)] sm:text-[10vw] lg:text-[8vw] italic">CTUG Events</h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-spider-light-gray sm:text-xl">Discover the ideas, competitions, and experiences bringing our community together.</p>
          <button type="button" onClick={() => scrollToSection("overview")} className="mt-14 inline-flex w-fit items-center gap-3 rounded-full border border-spider-blue/30 px-5 py-3 text-xs font-bold uppercase tracking-[0.25em] text-spider-white transition-colors hover:border-spider-blue-bright hover:bg-spider-blue/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-spider-blue-bright focus-visible:ring-offset-2 focus-visible:ring-offset-spider-navy shadow-[0_0_15px_rgba(0,87,184,0.3)]">
            Explore {event.title} <ArrowDown className="h-5 w-5 animate-bounce" />
          </button>
        </motion.div>
        <div className="pointer-events-none absolute bottom-8 left-1/2 h-12 w-px -translate-x-1/2 bg-gradient-to-b from-spider-red to-transparent" aria-hidden="true" />
      </motion.section>

      <EventSectionNav sections={sections} activeSection={activeSection} onSelect={scrollToSection} />

      <div className="container-page py-16 pb-64 lg:py-24 lg:pb-64 relative">
        <WebCorner className="top-10 left-0 text-spider-blue" />
        <div className="mx-auto max-w-5xl relative z-10">
          <motion.section id="event-overview" className="scroll-mt-[155px]" initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.6 }}>
            <div className="mb-12 border-b border-spider-blue/20 pb-8">
              <span className="badge mb-5 border-spider-blue/30 bg-spider-blue/10 text-spider-white shadow-[0_0_10px_rgba(0,168,255,0.2)]">{totalEvents} Events</span>
              <h2 className="font-display text-5xl uppercase tracking-tighter text-spider-white sm:text-7xl italic">{event.title}</h2>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-spider-muted">Explore the events and activities within {event.title}.</p>
            </div>
          </motion.section>

          {Object.keys(childGroups).length > 0 && (
            <section id="event-events" className="scroll-mt-[155px] space-y-16">
                  {Object.entries(childGroups).map(([catName, children]) => (
                    <div key={catName}>
                      <h3 className="font-display text-3xl sm:text-4xl uppercase tracking-tighter text-spider-white mb-8 border-b border-spider-blue/20 pb-4 italic">
                        {catName}
                      </h3>
                      <div className="grid gap-6 sm:grid-cols-2">
                        {children.map((child, i) => (
                          <EventCard key={child.id} event={child} index={i} />
                        ))}
                      </div>
                    </div>
                  ))}
            </section>
          )}
        </div>
      </div>
    </>
  );
}

