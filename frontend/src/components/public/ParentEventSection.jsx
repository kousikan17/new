import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays } from "lucide-react";
import { publicApi, resolveImageUrl } from "../../services/api";

export default function ParentEventSection({ pe }) {
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    publicApi
      .getParentEvent(pe.slug)
      .then((res) => setEvent(res.data?.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [pe.slug]);

  const children = event?.children || [];

  return (
    <section 
      id={`parent-event-${pe.slug}`} 
      className="parent-event-section container-page scroll-mt-[180px] py-4 sm:py-5"
    >
      <div className="mx-auto overflow-hidden rounded-2xl border bg-spider-navy/90 transition-all duration-300 border-spider-blue/20 hover:-translate-y-1 hover:border-spider-blue-bright/60 hover:shadow-[0_0_28px_rgba(0,168,255,0.16)]">
        <Link
          to={`/events/${pe.slug}`}
          className="group flex min-h-[170px] w-full items-center gap-5 p-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-spider-blue-bright sm:min-h-[190px] sm:gap-8 sm:p-8"
        >
          {pe.image && (
            <div className="hidden h-28 w-36 shrink-0 overflow-hidden rounded-xl border border-spider-blue/20 sm:block">
              <img src={resolveImageUrl(pe.image)} alt="" className="h-full w-full object-cover opacity-70 transition duration-500 group-hover:scale-105 group-hover:opacity-90" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-spider-blue-bright">Event section</p>
            <h2 className="font-display text-3xl uppercase tracking-tight text-spider-white transition-colors group-hover:text-spider-red sm:text-4xl">
              {pe.title}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-spider-muted sm:text-base">Explore events from this CTUG section.</p>
            <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-spider-muted">
              <CalendarDays className="h-4 w-4 text-spider-blue-bright" aria-hidden="true" />
              {loading ? "Loading events" : `${children.length} ${children.length === 1 ? "Event" : "Events"}`}
            </span>
          </div>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-spider-blue/20 text-spider-blue-bright transition-all group-hover:border-spider-blue-bright group-hover:bg-spider-blue/15" aria-hidden="true">
            <ArrowRight className="h-5 w-5" />
          </span>
        </Link>
      </div>
    </section>
  );
}
