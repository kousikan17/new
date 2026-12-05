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
      className="parent-event-section container-page scroll-mt-[160px] py-4 sm:py-5"
    >
      <div className="nexus-card mx-auto overflow-hidden">
        <Link
          to={`/events/${pe.slug}`}
          className="group flex min-h-[160px] w-full items-center gap-5 p-5 text-left sm:min-h-[180px] sm:gap-8 sm:p-8"
        >
          {pe.image && (
            <div className="hidden h-28 w-36 shrink-0 overflow-hidden rounded-xl border border-[#5C49C6]/35 sm:block">
              <img
                src={resolveImageUrl(pe.image)}
                alt={pe.title}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#22D3EE]">
              Flagship Series
            </p>
            <h2 className="font-display text-2xl font-bold text-[#F8FAFC] transition-colors group-hover:text-[#22D3EE] sm:text-3xl">
              {pe.title}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[#A1A1B5] sm:text-base">
              Explore all events and activities inside {pe.title}.
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#A1A1B5]">
              <CalendarDays className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
              {loading ? "Loading events..." : `${children.length} ${children.length === 1 ? "Event" : "Events"}`}
            </span>
          </div>
          <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#5C49C6]/45 bg-[#1A1A64]/60 text-[#22D3EE] transition-all group-hover:border-[#22D3EE] group-hover:bg-[#453AA4]"
            aria-hidden="true"
          >
            <ArrowRight className="h-5 w-5" />
          </span>
        </Link>
      </div>
    </section>
  );
}
