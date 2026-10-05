import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, Clock, MapPin, Tag, Users, ListChecks, ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import SEO from "../../components/public/SEO";
import Button from "../../components/public/Button";
import EventCard from "../../components/public/EventCard";
import { publicApi, resolveImageUrl } from "../../services/api";
import { WebBackground, SpiderGlow, WebCorner } from "../../components/public/SpiderWebs";

export default function ChildEventDetails() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    publicApi
      .getEventBySlug(slug)
      .then((res) => setEvent(res.data.data))
      .catch(() => setError("This event could not be found."))
      .finally(() => setLoading(false));
  };

  useEffect(load, [slug]);

  if (loading) return <Loader label="Loading event..." />;
  if (error || !event) return <ErrorState message={error || "Event not found."} onRetry={load} />;

  const dateObj = event.date ? new Date(event.date) : null;
  const displayTime = [event.start_time?.slice(0, 5), event.end_time?.slice(0, 5)].filter(Boolean).join(" - ") || "TBD";

  // Compute status correctly using backend status if available
  const actualStatus = event.effective_status || event.status || (dateObj && dateObj < new Date() ? 'completed' : 'upcoming');
  const isRegOpen = event.registration_enabled && actualStatus === "registration_open";
  const isCompleted = actualStatus === "completed";
  const isRegClosed = actualStatus === "registration_closed";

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
      <SEO title={event.title} description={event.short_description} />

      <div className="relative w-full h-[60vh] min-h-[400px] overflow-hidden bg-spider-navy">
        <WebBackground />
        <SpiderGlow color="red" className="top-1/4 left-1/4 w-[400px] h-[400px]" />
        {event.event_image ? (
          <img src={resolveImageUrl(event.event_image)} alt={event.title} className="absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-luminosity" />
        ) : (
          <div className="absolute inset-0 bg-spider-blue/10" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-spider-navy via-spider-navy/40 to-transparent" />
        
        <div className="container-page relative z-10 flex h-full flex-col justify-end pb-12">
          {event.parent_event ? (
            <Link to={`/events/${event.parent_event.slug}`} className="mb-6 inline-flex w-fit items-center gap-2 text-sm font-semibold tracking-wide uppercase text-spider-muted hover:text-spider-white transition-colors">
              <ArrowLeft className="h-4 w-4" /> Back to {event.parent_event.title}
            </Link>
          ) : (
            <Link to="/events" className="mb-6 inline-flex w-fit items-center gap-2 text-sm font-semibold tracking-wide uppercase text-spider-muted hover:text-spider-white transition-colors">
              <ArrowLeft className="h-4 w-4" /> Back to events
            </Link>
          )}
          <span className="badge border-spider-blue/30 text-spider-white bg-spider-blue/10 backdrop-blur-md w-fit mb-4 shadow-[0_0_10px_rgba(0,168,255,0.2)]">{event.event_category?.name || event.category}</span>
          <h1 className="font-display text-[12vw] sm:text-[8vw] lg:text-[6vw] font-bold text-spider-white uppercase leading-[0.9] tracking-tighter max-w-5xl italic drop-shadow-[0_0_20px_rgba(0,87,184,0.3)]">
            {event.title}
          </h1>
        </div>
      </div>

      <section className="container-page py-16 lg:py-24 relative">
        <WebCorner className="top-0 right-0 text-spider-red" />
        <div className="grid gap-16 lg:grid-cols-[1fr_400px] relative z-10">
          <div className="order-2 lg:order-1">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="prose-none">
              <h2 className="font-display text-4xl sm:text-5xl uppercase tracking-tighter text-spider-white mb-8 italic">About this event</h2>
              <div className="text-lg text-spider-muted leading-relaxed font-body whitespace-pre-line max-w-3xl">
                {event.full_description}
              </div>

              {event.rules && (
                <div className="mt-16">
                  <h3 className="font-display text-3xl sm:text-4xl uppercase tracking-tighter text-spider-white mb-6 flex items-center gap-3 italic">
                    <ListChecks className="h-8 w-8 text-spider-blue-bright" /> Rules & Guidelines
                  </h3>
                  <div className="text-lg text-spider-muted leading-relaxed font-body whitespace-pre-line max-w-3xl">
                    {event.rules}
                  </div>
                </div>
              )}

              {event.coordinators && (
                <div className="mt-16">
                  <h3 className="font-display text-3xl sm:text-4xl uppercase tracking-tighter text-spider-white mb-6 flex items-center gap-3 italic">
                    <Users className="h-8 w-8 text-spider-blue-bright" /> Coordinators
                  </h3>
                  <p className="text-lg text-spider-muted font-body">{event.coordinators}</p>
                </div>
              )}

              {event.gallery && event.gallery.length > 0 && (
                <div className="mt-20">
                  <h3 className="font-display text-4xl uppercase tracking-tighter text-spider-white mb-10 italic">Event Gallery</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {event.gallery.map((img) => (
                      <div key={img.id} className="aspect-square rounded-[24px] overflow-hidden bg-spider-navy border border-spider-blue/20">
                        <img src={resolveImageUrl(img.image_url)} alt="" className="w-full h-full object-cover transition-transform duration-500 hover:scale-105 opacity-80 hover:opacity-100" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </div>

          <motion.aside initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="order-1 lg:order-2">
            <div className="editorial-card-black lg:sticky lg:top-32 p-8 sm:p-10 shadow-[0_0_30px_rgba(0,87,184,0.15)] overflow-hidden relative">
              <WebCorner className="bottom-0 left-0 text-spider-blue rotate-180" />
              <h3 className="mb-8 font-display text-3xl uppercase tracking-tight text-spider-white border-b border-spider-blue/20 pb-4 italic relative z-10">Details</h3>
              <ul className="space-y-6 relative z-10">
                <li className="flex items-start gap-4">
                  <Calendar className="h-6 w-6 mt-1 text-spider-blue-bright shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-xs font-bold uppercase tracking-widest text-spider-light-gray mb-1">Date</span>
                    <span className="text-xl font-semibold text-spider-white">{dateObj ? dateObj.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "TBD"}</span>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <Clock className="h-6 w-6 mt-1 text-spider-blue-bright shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-xs font-bold uppercase tracking-widest text-spider-light-gray mb-1">Time</span>
                    <span className="text-xl font-semibold text-spider-white">{displayTime}</span>
                  </div>
                </li>
                <li className="flex items-start gap-4">
                  <MapPin className="h-6 w-6 mt-1 text-spider-blue-bright shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-xs font-bold uppercase tracking-widest text-spider-light-gray mb-1">Location</span>
                    <span className="text-xl font-semibold text-spider-white">{event.venue || "TBD"}</span>
                    {event.location_url && (
                      <a href={event.location_url} target="_blank" rel="noreferrer" className="text-spider-red hover:text-spider-blue-bright font-bold uppercase tracking-wider text-xs inline-flex items-center gap-1 mt-2 transition-colors">
                        View Map <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </li>
              </ul>

              <div className="mt-12 pt-8 border-t border-spider-blue/20 relative z-10">
                {isRegOpen ? (
                  <Button to={`/event/${event.slug}/register`} variant="primary" className="w-full py-4 text-base">
                    Register Now <ArrowRight className="h-5 w-5" />
                  </Button>
                ) : isCompleted ? (
                  <div className="w-full text-center py-4 border border-spider-blue/20 rounded-full font-semibold uppercase tracking-wider text-spider-light-gray">
                    Event Completed
                  </div>
                ) : isRegClosed ? (
                  <div className="w-full text-center py-4 border border-spider-blue/20 rounded-full font-semibold uppercase tracking-wider text-spider-light-gray">
                    Registration Closed
                  </div>
                ) : (
                  <div className="w-full text-center py-4 border border-spider-blue/20 rounded-full font-semibold uppercase tracking-wider text-spider-white">
                    {event.registration_enabled ? "Registration opens soon" : "No registration required"}
                  </div>
                )}
              </div>

            </div>
          </motion.aside>
        </div>
      </section>
    </>
  );
}
