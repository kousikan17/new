import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Calendar, MapPin, ArrowRight, Sparkles, Cpu } from "lucide-react";
import { resolveImageUrl } from "../../services/api";
import { formatEventDate, parseIstDate } from "../../lib/dateTime";

export default function EventCard({ event, index = 0 }) {
  const [imageError, setImageError] = useState(false);
  const dateObj = parseIstDate(event.date);
  const formattedDate = formatEventDate(event.date, event.end_date);

  const status = event.effective_status || event.status || (dateObj && dateObj < new Date() ? "completed" : "upcoming");
  const isRegistrationOpen = Boolean(event.registration_enabled) && (event.registration_open ?? status === "registration_open");
  const detailUrl = event.is_parent_event ? `/events/${event.slug}` : `/event/${event.slug}`;

  const categoryName = event.event_category?.name || event.category || "Event";

  const statusBadge = event.is_parent_event
    ? { label: "Multi-Event Series", cls: "border-[#22D3EE]/50 bg-[#22D3EE]/15 text-[#22D3EE]" }
    : status === "ongoing" || event.schedule_status === "active"
      ? { label: "Active Now", cls: "border-emerald-400/60 bg-emerald-500/20 text-emerald-200" }
      : isRegistrationOpen
        ? { label: "Registration Open", cls: "border-[#F43F75]/60 bg-[#F43F75]/20 text-[#F8FAFC]" }
        : status === "completed" || event.schedule_status === "completed"
          ? { label: "Completed", cls: "border-white/15 bg-[#0B0930]/75 text-[#A1A1B5]" }
          : status === "registration_closed" || event.registration_status === "closed"
            ? { label: "Registration Closed", cls: "border-[#5C49C6]/45 bg-[#1A1A64]/80 text-[#A1A1B5]" }
            : status === "scheduled" || event.schedule_status === "scheduled"
              ? { label: "Scheduled", cls: "border-[#5C49C6]/50 bg-[#5C49C6]/25 text-[#F8FAFC]" }
              : { label: "Upcoming", cls: "border-[#5C49C6]/50 bg-[#5C49C6]/25 text-[#F8FAFC]" };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index, 6) * 0.05 }}
      className="nexus-card group relative flex h-full flex-col overflow-hidden"
    >
      {/* Image Header */}
      <Link to={detailUrl} className="relative block h-56 sm:h-64 w-full shrink-0 overflow-hidden bg-[#1A1A64]">
        {event.event_image && !imageError ? (
          <img
            src={resolveImageUrl(event.event_image)}
            alt={event.title}
            onError={() => setImageError(true)}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1A1A64] via-[#2C2A89]/50 to-[#0B0930]">
            <Cpu className="h-14 w-14 text-[#22D3EE]/35" />
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0930] via-[#0B0930]/20 to-transparent opacity-90" />

        {/* Badges */}
        <div className="absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full border border-[#5C49C6]/55 bg-[#0B0930]/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#22D3EE] backdrop-blur-md">
            {categoryName}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider backdrop-blur-md ${statusBadge.cls}`}
          >
            {isRegistrationOpen && <span className="h-1.5 w-1.5 rounded-full bg-[#F43F75]" aria-hidden="true" />}
            {statusBadge.label}
          </span>
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#A1A1B5]">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
            {formattedDate}
          </span>
          <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#5C49C6]" aria-hidden="true" />
            <span className="truncate">{event.venue || "CTUG Campus"}</span>
          </span>
        </div>

        <Link to={detailUrl} className="mt-3 block">
          <h3 className="font-display line-clamp-2 text-xl font-bold leading-snug text-[#F8FAFC] transition-colors group-hover:text-[#22D3EE] sm:text-2xl">
            {event.title}
          </h3>
        </Link>

        {event.short_description && (
          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[#A1A1B5]">
            {event.short_description}
          </p>
        )}

        {/* Action Footer */}
        <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-[#5C49C6]/25 pt-5">
          <Link
            to={detailUrl}
            className={`btn flex-1 py-2.5 text-xs ${
              isRegistrationOpen ? "btn-outline" : "btn-purple"
            }`}
          >
            {event.is_parent_event ? "Explore Series" : "View Details"}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          {isRegistrationOpen && (
            <Link
              to={`/event/${event.slug}/register`}
              className="btn btn-pink flex-1 py-2.5 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Register Now
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  );
}
