import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  ListChecks,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import SEO from "../../components/public/SEO";
import Button from "../../components/public/Button";
import EventCard from "../../components/public/EventCard";
import CountdownTimer from "../../components/public/CountdownTimer";
import Modal from "../../components/public/Modal";
import { AmbientGlow, CosmicGrid, HudCorner } from "../../components/public/CosmicBackdrop";
import { publicApi, resolveImageUrl } from "../../services/api";
import { formatEventDate, formatIstDateTime, parseIstDate } from "../../lib/dateTime";

export default function ChildEventDetails() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [relatedEvents, setRelatedEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [previewImg, setPreviewImg] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    Promise.allSettled([publicApi.getEventBySlug(slug), publicApi.getEvents()])
      .then(([evtRes, listRes]) => {
        if (evtRes.status !== "fulfilled" || !evtRes.value?.data?.data) {
          setError("This event could not be found.");
          return;
        }
        const current = evtRes.value.data.data;
        setEvent(current);

        if (listRes.status === "fulfilled") {
          const all = listRes.value?.data?.data || [];
          const related = all
            .filter((item) => item.id !== current.id)
            .sort((a, b) => {
              const sameParent =
                (a.parent_event_id && a.parent_event_id === current.parent_event_id ? 1 : 0) -
                (b.parent_event_id && b.parent_event_id === current.parent_event_id ? 1 : 0);
              return -sameParent;
            })
            .slice(0, 3);
          setRelatedEvents(related);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, [slug]);

  if (loading) return <Loader label="Loading event details..." />;
  if (error || !event) return <ErrorState message={error || "Event not found."} onRetry={load} />;

  const dateObj = parseIstDate(event.date, event.start_time || "00:00");
  const startTarget = event.event_start_at || (dateObj ? dateObj.toISOString() : null);
  const displayTime =
    [event.start_time?.slice(0, 5), event.end_time?.slice(0, 5)].filter(Boolean).join(" - ") || "TBD";

  const actualStatus =
    event.effective_status || event.status || (dateObj && dateObj < new Date() ? "completed" : "upcoming");
  const isRegOpen = Boolean(event.registration_enabled) && (event.registration_open ?? actualStatus === "registration_open");
  const isCompleted = actualStatus === "completed" || event.schedule_status === "completed";
  const isActive = actualStatus === "ongoing" || event.schedule_status === "active";
  const isRegClosed = !isRegOpen && (actualStatus === "registration_closed" || event.registration_status === "closed");
  const isRegUpcoming = !isRegOpen && event.registration_status === "upcoming";
  const isFuture = startTarget && new Date(startTarget).getTime() > Date.now();

  return (
    <>
      <SEO title={event.title} description={event.short_description || `Details for ${event.title}`} />

      {/* Event Banner */}
      <section className="relative flex min-h-[420px] items-end overflow-hidden border-b border-[#5C49C6]/25 bg-nexus-gradient pt-24 pb-12 sm:min-h-[480px]">
        <CosmicGrid />
        <AmbientGlow color="purple" className="top-0 left-1/4 h-72 w-72 opacity-30" />

        {event.event_image && (
          <img
            src={resolveImageUrl(event.event_image)}
            alt={event.title}
            fetchpriority="high"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0930] via-[#0B0930]/65 to-[#0B0930]/35" />

        <div className="container-page relative z-10 w-full">
          {event.parent_event ? (
            <Link
              to={`/events/${event.parent_event.slug}`}
              className="mb-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A1A1B5] hover:text-[#22D3EE] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Back to {event.parent_event.title}
            </Link>
          ) : (
            <Link
              to="/events"
              className="mb-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A1A1B5] hover:text-[#22D3EE] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Events
            </Link>
          )}

          <div className="mb-4 flex flex-wrap items-center gap-2.5">
            {(event.event_category?.name || event.category) && (
              <span className="rounded-full border border-[#5C49C6]/50 bg-[#1A1A64]/80 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                {event.event_category?.name || event.category}
              </span>
            )}
            {isActive && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/60 bg-emerald-500/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-200">
                <Sparkles className="h-3.5 w-3.5 text-emerald-300" /> Active Now
              </span>
            )}
            {isRegOpen && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F43F75]/60 bg-[#F43F75]/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]">
                <Sparkles className="h-3.5 w-3.5 text-[#F43F75]" /> Registration Open
              </span>
            )}
          </div>

          <h1 className="font-display max-w-4xl text-4xl font-bold leading-tight tracking-tight text-[#F8FAFC] sm:text-5xl lg:text-6xl">
            {event.title}
          </h1>

          {event.short_description && (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#A1A1B5] sm:text-lg">
              {event.short_description}
            </p>
          )}
        </div>
      </section>

      {/* Main Content + Sticky Details Card */}
      <section className="container-page py-14 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="order-2 space-y-12 lg:order-1"
          >
            {event.full_description && (
              <div className="nexus-card p-7 sm:p-10">
                <h2 className="font-display mb-5 text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
                  About This Event
                </h2>
                <div className="whitespace-pre-line text-base leading-relaxed text-[#A1A1B5]">
                  {event.full_description}
                </div>
              </div>
            )}

            {event.rules && (
              <div className="nexus-card p-7 sm:p-10">
                <h3 className="font-display mb-5 flex items-center gap-3 text-2xl font-bold text-[#F8FAFC]">
                  <ListChecks className="h-6 w-6 text-[#22D3EE]" /> Rules & Guidelines
                </h3>
                <div className="whitespace-pre-line text-base leading-relaxed text-[#A1A1B5]">
                  {event.rules}
                </div>
              </div>
            )}

            {event.coordinators && (
              <div className="nexus-card p-7 sm:p-10">
                <h3 className="font-display mb-4 flex items-center gap-3 text-2xl font-bold text-[#F8FAFC]">
                  <Users className="h-6 w-6 text-[#5C49C6]" /> Event Coordinators
                </h3>
                <p className="whitespace-pre-line text-base text-[#A1A1B5]">{event.coordinators}</p>
              </div>
            )}

            {event.gallery && event.gallery.length > 0 && (
              <div>
                <h3 className="font-display mb-6 text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
                  Event Gallery
                </h3>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                  {event.gallery.map((img) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setPreviewImg(img)}
                      className="nexus-card aspect-square overflow-hidden p-0"
                    >
                      <img
                        src={resolveImageUrl(img.image_url)}
                        alt={img.title || event.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Sidebar */}
          <motion.aside
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 }}
            className="order-1 lg:order-2"
          >
            <div className="nexus-card relative overflow-hidden p-7 sm:p-8 lg:sticky lg:top-24">
              <HudCorner className="bottom-0 right-0 rotate-90 text-[#5C49C6]" />
              <h3 className="font-display mb-6 border-b border-[#5C49C6]/25 pb-4 text-2xl font-bold text-[#F8FAFC]">
                Event Details
              </h3>

              {isFuture && startTarget && (
                <div className="mb-6 rounded-2xl border border-[#5C49C6]/35 bg-[#0B0930]/75 p-4">
                  <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#22D3EE]">
                    Starts In
                  </p>
                  <CountdownTimer targetDate={startTarget} compact />
                </div>
              )}

              <ul className="space-y-5">
                <li className="flex items-start gap-3.5">
                  <Calendar className="mt-1 h-5 w-5 shrink-0 text-[#22D3EE]" />
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1B5]">
                      Date
                    </span>
                    <span className="text-base font-semibold text-[#F8FAFC]">
                      {event.date
                        ? formatEventDate(event.date, event.end_date, {
                            weekday: "long",
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          })
                        : "TBD"}
                    </span>
                  </div>
                </li>

                <li className="flex items-start gap-3.5">
                  <Clock className="mt-1 h-5 w-5 shrink-0 text-[#22D3EE]" />
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1B5]">
                      Time
                    </span>
                    <span className="text-base font-semibold text-[#F8FAFC]">{displayTime}</span>
                  </div>
                </li>

                <li className="flex items-start gap-3.5">
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#22D3EE]" />
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-wider text-[#A1A1B5]">
                      Venue
                    </span>
                    <span className="text-base font-semibold text-[#F8FAFC]">{event.venue || "TBD"}</span>
                    {event.location_url && (
                      <a
                        href={event.location_url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#22D3EE] hover:text-[#F43F75]"
                      >
                        View Map <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </li>
              </ul>

              <div className="mt-8 border-t border-[#5C49C6]/25 pt-6">
                {isRegOpen ? (
                  <Button to={`/event/${event.slug}/register`} variant="pink" className="w-full py-3.5">
                    Register Now <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : isCompleted ? (
                  <div className="w-full rounded-full border border-[#5C49C6]/35 bg-[#0B0930]/60 py-3 text-center text-xs font-semibold uppercase tracking-wider text-[#A1A1B5]">
                    Event Completed
                  </div>
                ) : isRegClosed ? (
                  <div className="w-full rounded-full border border-[#5C49C6]/35 bg-[#0B0930]/60 py-3 text-center text-xs font-semibold uppercase tracking-wider text-[#A1A1B5]">
                    Registration Closed
                  </div>
                ) : (
                  <div className="w-full rounded-full border border-[#5C49C6]/35 bg-[#0B0930]/60 px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]">
                    {isRegUpcoming && (event.registration_start_at || event.registration_start_date)
                      ? `Registration Opens ${formatIstDateTime(event.registration_start_at || event.registration_start_date)}`
                      : event.registration_enabled
                        ? "Registration Opens Soon"
                        : "No Registration Required"}
                  </div>
                )}
              </div>
            </div>
          </motion.aside>
        </div>

        {/* Related Events */}
        {relatedEvents.length > 0 && (
          <div className="mt-20 border-t border-[#5C49C6]/25 pt-16">
            <div className="mb-8 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-[#F8FAFC] sm:text-3xl">
                Related Events
              </h2>
              <Link to="/events" className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE] hover:text-[#F43F75]">
                View All Events →
              </Link>
            </div>
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {relatedEvents.map((rel, i) => (
                <EventCard key={rel.id} event={rel} index={i} />
              ))}
            </div>
          </div>
        )}
      </section>

      <Modal open={Boolean(previewImg)} onClose={() => setPreviewImg(null)} ariaLabel="Event photo preview">
        {previewImg && (
          <div className="p-6 text-center">
            <img
              src={resolveImageUrl(previewImg.image_url)}
              alt={previewImg.title || event.title}
              className="mx-auto max-h-[75vh] w-auto rounded-xl object-contain"
            />
          </div>
        )}
      </Modal>
    </>
  );
}
