import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Sparkles, AlertCircle } from "lucide-react";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import SEO from "../../components/public/SEO";
import EventCard from "../../components/public/EventCard";
import { publicApi, resolveImageUrl } from "../../services/api";
import { WebBackground, SpiderGlow, WebCorner } from "../../components/public/SpiderWebs";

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
      .catch(() => {
        setError("This section could not be found.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, [sectionSlug]);

  if (loading) return <Loader label="Loading section events..." />;
  if (error || !section) return <ErrorState message={error || "Section not found."} onRetry={load} />;

  const children = section.children || [];
  const eventCount = children.length;

  return (
    <>
      <SEO title={`${section.title} Events`} description={`Explore all events from ${section.title}`} />

      {/* Hero Section */}
      <section className="relative flex flex-col justify-center overflow-hidden bg-spider-navy pt-24 pb-16 lg:pt-32 lg:pb-24">
        <WebBackground />
        <SpiderGlow color="blue" className="top-0 left-1/4 w-[600px] h-[600px] opacity-40" />
        <WebCorner className="top-0 right-0 rotate-90 text-spider-red opacity-30" />
        
        <div className="container-page relative z-10 flex flex-col items-center text-center">
          <Link to="/events" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold tracking-wide uppercase text-spider-muted hover:text-spider-red transition-colors">
            <ArrowLeft className="h-4 w-4" /> All Sections
          </Link>
          
          <div className="mb-4 inline-flex items-center justify-center gap-2 rounded-full border border-spider-blue/30 bg-spider-blue/5 px-4 py-1.5 backdrop-blur-sm">
            <Sparkles className="h-4 w-4 text-spider-blue-bright" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-spider-blue-bright">
              {eventCount} {eventCount === 1 ? "EVENT" : "EVENTS"}
            </span>
          </div>

          <h1 className="font-display text-4xl font-bold uppercase tracking-tighter text-spider-white drop-shadow-[0_0_24px_rgba(225,6,0,0.4)] sm:text-6xl lg:text-7xl italic">
            {section.title} <span className="text-spider-red">EVENTS</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base text-spider-light-gray sm:text-lg">
            Explore all events from this CTUG section.
          </p>
        </div>
      </section>

      {/* Events Grid Section */}
      <section className="relative min-h-[50vh] bg-spider-black py-16 lg:py-24">
        <SpiderGlow color="red" className="bottom-0 right-1/4 w-[500px] h-[500px] opacity-20" />
        <div className="absolute left-1/2 top-0 h-px w-3/4 -translate-x-1/2 bg-gradient-to-r from-transparent via-spider-blue-bright/50 to-transparent" />

        <div className="container-page relative z-10 mx-auto max-w-6xl">
          {eventCount === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-spider-blue/20 bg-spider-navy/50 py-24 text-center backdrop-blur-sm">
              <AlertCircle className="mb-4 h-12 w-12 text-spider-blue/40" />
              <h3 className="font-display text-2xl uppercase tracking-wider text-spider-white">No events available</h3>
              <p className="mt-2 max-w-sm text-spider-muted">There are currently no events announced for this section. Check back later!</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {children.map((child, index) => (
                <EventCard key={child.id} event={child} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
