import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowLeft, Sparkles } from "lucide-react";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import SEO from "../../components/public/SEO";
import EventCard from "../../components/public/EventCard";
import EventSectionNav from "../../components/public/EventSectionNav";
import { AmbientGlow, CosmicGrid } from "../../components/public/CosmicBackdrop";
import { publicApi, resolveImageUrl } from "../../services/api";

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
    const target = Math.max(0, section.getBoundingClientRect().top + window.scrollY - 140);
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
      { rootMargin: "-140px 0px -55% 0px", threshold: [0.1, 0.35, 0.6] }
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
      if (section) scrollToTarget(section);
    });
  }, [event, sections.length, prefersReducedMotion]);

  const scrollToSection = (sectionId) => {
    const section = document.getElementById(`event-${sectionId}`);
    if (!section) return;
    window.history.replaceState(null, "", `${window.location.pathname}#${sectionId}`);
    setActiveSection(sectionId);
    scrollToTarget(section);
  };

  if (loading) return <Loader label="Loading event series..." />;
  if (error || !event) return <ErrorState message={error || "Event not found."} onRetry={load} />;

  const totalEvents = event.children ? event.children.length : 0;

  const childGroups = {};
  if (event.children && event.children.length > 0) {
    event.children.forEach((child) => {
      const catName = child.event_category?.name || "Events";
      if (!childGroups[catName]) childGroups[catName] = [];
      childGroups[catName].push(child);
    });
  }

  return (
    <>
      <SEO title={event.title} description={`Events for ${event.title}`} />

      <motion.section
        ref={welcomeRef}
        style={
          prefersReducedMotion
            ? undefined
            : { opacity: 1 - welcomeProgress, transform: `translateY(${-50 * welcomeProgress}px)` }
        }
        className="relative flex min-h-[75svh] items-center overflow-hidden bg-mocha-hero text-[#FFFAF2] will-change-transform"
      >
        <CosmicGrid className="opacity-20" />
        <AmbientGlow color="purple" className="top-1/4 left-1/4 h-96 w-96" />

        {event.image && (
          <img
            src={resolveImageUrl(event.image)}
            alt={event.title}
            fetchpriority="high"
            className="absolute inset-0 h-full w-full object-cover opacity-25"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#5B4632] via-[#5B4632]/75 to-[#5B4632]/40" />

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="container-page relative z-10 flex w-full flex-col justify-center py-20"
        >
          <Link
            to="/events"
            className="mb-6 inline-flex w-fit items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F4D9A0] hover:text-[#FFFFFF] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Events
          </Link>

          <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-[#F4D9A0]/40 bg-[#4A3827] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#F4D9A0]">
            <Sparkles className="h-3.5 w-3.5" /> Flagship Event Series
          </span>

          <h1 className="font-display max-w-4xl text-4xl font-bold tracking-tight text-[#FFFFFF] sm:text-6xl lg:text-7xl">
            {event.title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#FFFAF2]/85 sm:text-lg">
            Discover the competitions, workshops, and collaborative sessions inside {event.title}.
          </p>

          <button
            type="button"
            onClick={() => scrollToSection("overview")}
            className="btn btn-primary mt-10 w-fit"
          >
            Explore {event.title} <ArrowDown className="h-4 w-4" />
          </button>
        </motion.div>
      </motion.section>

      <EventSectionNav sections={sections} activeSection={activeSection} onSelect={scrollToSection} />

      <div className="container-page py-16 pb-28 lg:py-20">
        <div className="mx-auto max-w-6xl space-y-16">
          <section id="event-overview" className="scroll-mt-[140px]">
            <div className="nexus-card p-8 sm:p-10">
              <span className="inline-flex rounded-full border border-[#E8DCC8] bg-[#F4D9A0]/60 px-3.5 py-1 text-xs font-semibold text-[#5B4632]">
                {totalEvents} {totalEvents === 1 ? "Event" : "Events"}
              </span>
              <h2 className="font-display mt-4 text-3xl font-bold text-[#5B4632] sm:text-5xl">
                {event.title}
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#756B60]">
                Select any activity below to inspect the full brief, schedule, rules, and registration options.
              </p>
            </div>
          </section>

          {Object.keys(childGroups).length > 0 && (
            <section id="event-events" className="scroll-mt-[140px] space-y-14">
              {Object.entries(childGroups).map(([catName, children]) => (
                <div key={catName}>
                  <h3 className="font-display mb-6 border-b border-[#E8DCC8] pb-3 text-2xl font-bold capitalize text-[#5B4632] sm:text-3xl">
                    {catName}
                  </h3>
                  <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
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
