import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, Clock, MapPin, Tag, Users, ListChecks, ArrowLeft, ArrowRight } from "lucide-react";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import SEO from "../../components/public/SEO";
import Button from "../../components/public/Button";
import { publicApi, resolveImageUrl } from "../../services/api";

export default function EventDetails() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    publicApi
      .getEventBySlug(slug)
      .then((res) => setEvent(res.data.event))
      .catch(() => setError("This event could not be found."))
      .finally(() => setLoading(false));
  };

  useEffect(load, [slug]);

  if (loading) return <Loader label="Loading event..." />;
  if (error || !event) return <ErrorState message={error || "Event not found."} onRetry={load} />;

  const dateObj = new Date(event.date);

  return (
    <>
      <SEO title={event.title} description={event.shortDescription} />

      <div className="relative h-72 sm:h-96 w-full overflow-hidden bg-ink-950">
        {event.image ? (
          <img src={resolveImageUrl(event.image)} alt={event.title} className="h-full w-full object-cover opacity-50" />
        ) : (
          <div className="absolute inset-0 bg-grid-pattern bg-[size:32px_32px] opacity-30" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/70 to-ink-950/20" />
        <div className="container-page relative flex h-full flex-col justify-end pb-10">
          <Link to="/events" className="mb-4 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back to events
          </Link>
          <span className="badge bg-gold-400 text-ink-950 w-fit mb-3">{event.category}</span>
          <h1 className="text-3xl sm:text-4xl font-bold text-white max-w-3xl">{event.title}</h1>
        </div>
      </div>

      <section className="container-page py-14">
        <div className="grid gap-10 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="prose-none">
              <h2 className="text-xl font-semibold text-navy-900 mb-3">About this event</h2>
              <p className="text-navy-600 leading-relaxed whitespace-pre-line">{event.description}</p>

              {event.rules && (
                <div className="mt-8">
                  <h3 className="flex items-center gap-2 text-lg font-semibold text-navy-900 mb-3">
                    <ListChecks className="h-5 w-5 text-royal-400" /> Rules & Guidelines
                  </h3>
                  <p className="text-navy-600 leading-relaxed whitespace-pre-line">{event.rules}</p>
                </div>
              )}

              {event.coordinators && (
                <div className="mt-8">
                  <h3 className="flex items-center gap-2 text-lg font-semibold text-navy-900 mb-3">
                    <Users className="h-5 w-5 text-royal-400" /> Coordinators
                  </h3>
                  <p className="text-navy-600">{event.coordinators}</p>
                </div>
              )}
            </motion.div>
          </div>

          <motion.aside initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="lg:sticky lg:top-24 h-fit">
            <div className="card p-6">
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-navy-400">Event Information</h3>
              <ul className="space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <Calendar className="h-4 w-4 mt-0.5 text-royal-400 shrink-0" />
                  <span className="text-navy-700">{dateObj.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="h-4 w-4 mt-0.5 text-royal-400 shrink-0" />
                  <span className="text-navy-700">{event.time}</span>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 mt-0.5 text-royal-400 shrink-0" />
                  <span className="text-navy-700">{event.venue}</span>
                </li>
                <li className="flex items-start gap-3">
                  <Tag className="h-4 w-4 mt-0.5 text-royal-400 shrink-0" />
                  <span className="text-navy-700">{event.category}</span>
                </li>
              </ul>

              {event.registrationEnabled ? (
                <Button to={`/events/${event.slug}/register`} variant="gold" className="mt-6 w-full">
                  Register Now <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <p className="mt-6 rounded-xl bg-navy-50 px-4 py-3 text-center text-sm text-navy-500">
                  Registration is not open for this event.
                </p>
              )}
            </div>
          </motion.aside>
        </div>
      </section>
    </>
  );
}
