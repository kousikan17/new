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
    ? { label: "Multi-Event Series", cls: "border-[#DFC080] bg-[#F4D9A0] text-[#5B4632]" }
    : status === "ongoing" || event.schedule_status === "active"
      ? { label: "Active Now", cls: "border-[#4A3827] bg-[#5B4632] text-[#FFFFFF]" }
      : isRegistrationOpen
        ? { label: "Registration Open", cls: "border-[#B56A22] bg-[#C8792C] text-[#29231D]" }
        : status === "completed" || event.schedule_status === "completed"
          ? { label: "Completed", cls: "border-[#E8DCC8] bg-[#FFFAF2] text-[#756B60]" }
          : status === "registration_closed" || event.registration_status === "closed"
            ? { label: "Registration Closed", cls: "border-[#E8DCC8] bg-[#FFFAF2] text-[#5B4632]" }
            : status === "scheduled" || event.schedule_status === "scheduled"
              ? { label: "Scheduled", cls: "border-[#DFC080] bg-[#F4D9A0] text-[#5B4632]" }
              : { label: "Upcoming", cls: "border-[#DFC080] bg-[#F4D9A0] text-[#5B4632]" };

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.04 }}
      className="nexus-card group relative flex h-full flex-col overflow-hidden"
    >
      {/* Image Header */}
      <Link to={detailUrl} className="relative block h-56 sm:h-64 w-full shrink-0 overflow-hidden bg-[#F4D9A0]/35 border-b border-[#E8DCC8]">
        {event.event_image && !imageError ? (
          <img
            src={resolveImageUrl(event.event_image)}
            alt={event.title}
            onError={() => setImageError(true)}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#F4D9A0]/35">
            <Cpu className="h-14 w-14 text-[#5B4632]/40" />
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#29231D]/55 via-transparent to-transparent" />

        {/* Badges */}
        <div className="absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full border border-[#E8DCC8] bg-[#FFFFFF]/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#5B4632] shadow-sm">
            {categoryName}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wider shadow-sm ${statusBadge.cls}`}
          >
            {isRegistrationOpen && <span className="h-1.5 w-1.5 rounded-full bg-[#29231D]" aria-hidden="true" />}
            {statusBadge.label}
          </span>
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#756B60]">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#C8792C]" aria-hidden="true" />
            {formattedDate}
          </span>
          <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#5B4632]" aria-hidden="true" />
            <span className="truncate">{event.venue || "CTUG Campus"}</span>
          </span>
        </div>

        <Link to={detailUrl} className="mt-3 block">
          <h3 className="font-display line-clamp-2 text-xl font-bold leading-snug text-[#5B4632] transition-colors group-hover:text-[#C8792C] sm:text-2xl">
            {event.title}
          </h3>
        </Link>

        {event.short_description && (
          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[#756B60]">
            {event.short_description}
          </p>
        )}

        {/* Action Footer */}
        <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-[#E8DCC8] pt-5">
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
              className="btn btn-primary flex-1 py-2.5 text-xs"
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
