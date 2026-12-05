import { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Sparkles, AlertCircle } from "lucide-react";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import SEO from "../../components/public/SEO";
import EventCard from "../../components/public/EventCard";
import ParentEventNav from "../../components/public/ParentEventNav";
import { AmbientGlow, CosmicGrid } from "../../components/public/CosmicBackdrop";
import { publicApi, resolveImageUrl } from "../../services/api";

export default function SectionEventsPage() {
  const { sectionSlug } = useParams();
  const [section, setSection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    publicApi
      .getParentEvent(sectionSlug)
      .then((res) => setSection(res.data?.data))
      .catch(() => setError("This event series could not be found."))
      .finally(() => setLoading(false));
  };

  useEffect(load, [sectionSlug]);

  const children = section?.children || [];

  const groupedEvents = useMemo(() => {
    const groups = {};
    children.forEach((event) => {
      const cat = (event.event_category?.name || event.category || "Events").trim();
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(event);
    });
    return groups;
  }, [children]);

  if (loading) return <Loader label="Loading section events..." />;
  if (error || !section) return <ErrorState message={error || "Section not found."} onRetry={load} />;

  return (
    <>
      <SEO title={`${section.title} Events`} description={`Explore all events from ${section.title}`} />

      <section className="relative overflow-hidden border-b border-[#5C49C6]/25 bg-nexus-gradient pt-16 pb-16 text-center sm:pt-24 sm:pb-20">
        <CosmicGrid />
        <AmbientGlow color="purple" className="-top-24 left-1/4 h-80 w-80 opacity-30" />
        <AmbientGlow color="cyan" className="bottom-0 right-1/4 h-64 w-64 opacity-20" />

        {section.image && (
          <img
            src={resolveImageUrl(section.image)}
            alt={section.title}
            fetchpriority="high"
            className="absolute inset-0 h-full w-full object-cover opacity-20"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0930] via-[#0B0930]/60 to-[#0B0930]/30" />

        <div className="container-page relative z-10 flex flex-col items-center">
          <Link
            to="/events"
            className="mb-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A1A1B5] hover:text-[#22D3EE] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> All Events
          </Link>

          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#5C49C6]/50 bg-[#1A1A64]/75 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#22D3EE]">
            <Sparkles className="h-3.5 w-3.5" /> Flagship Event Series
          </span>

          <h1 className="font-display text-4xl font-bold tracking-tight text-[#F8FAFC] sm:text-6xl lg:text-7xl">
            {section.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#A1A1B5] sm:text-lg">
            Explore all technical activities, workshops, and competitions under {section.title}.
          </p>
        </div>
      </section>

      <ParentEventNav activeSlug={section.slug} />

      <section className="container-page relative z-10 py-16 lg:py-24">
        {children.length === 0 ? (
          <div className="nexus-card flex flex-col items-center justify-center py-20 text-center">
            <AlertCircle className="mb-4 h-12 w-12 text-[#22D3EE]/60" />
            <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">Activities coming soon</h2>
            <p className="mt-2 max-w-sm text-sm text-[#A1A1B5]">
              There are currently no events announced under this series. Check back soon.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-16">
            {Object.entries(groupedEvents).map(([category, list]) => (
              <div key={category}>
                <div className="mb-7 flex items-center justify-between border-b border-[#5C49C6]/25 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#22D3EE] shadow-[0_0_10px_#22D3EE]" />
                    <h2 className="font-display text-2xl font-bold capitalize text-[#F8FAFC] sm:text-3xl">
                      {category}
                    </h2>
                  </div>
                  <span className="rounded-full border border-[#5C49C6]/40 bg-[#1A1A64]/65 px-3.5 py-1 text-xs font-semibold text-[#22D3EE]">
                    {list.length} {list.length === 1 ? "Event" : "Events"}
                  </span>
                </div>

                <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((event, index) => (
                    <EventCard key={event.id} event={event} index={index} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
