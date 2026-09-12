import { motion } from "framer-motion";
import { Calendar, Clock, MapPin, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { resolveImageUrl } from "../../services/api";

const categoryColors = {
  Technical: "bg-royal-500/15 text-royal-300",
  Workshop: "bg-emerald-400/15 text-emerald-300",
  Competition: "bg-red-400/15 text-red-300",
  Seminar: "bg-gold-400/15 text-gold-300",
  Hackathon: "bg-purple-400/15 text-purple-300",
};

export default function EventCard({ event, index = 0 }) {
  const dateObj = new Date(event.date);
  const isUpcoming = dateObj >= new Date(new Date().toDateString());

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
    >
      <Link
        to={`/events/${event.slug}`}
        className="card group relative flex h-full flex-col overflow-hidden hover:border-electric-500/40 hover:-translate-y-1"
      >
        <span className="absolute inset-x-0 top-0 z-10 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-electric-400 to-gold-400 transition-transform duration-300 group-hover:scale-x-100" />

        <div className="relative h-48 w-full overflow-hidden bg-ink-700">
          {event.image ? (
            <img
              src={resolveImageUrl(event.image)}
              alt={event.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-ink-700 to-ink-950 text-white/15">
              <Calendar className="h-10 w-10" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent" />
          <span
            className={`badge absolute top-3 left-3 ${categoryColors[event.category] || "bg-white/10 text-slate-300"}`}
          >
            {event.category}
          </span>
          {isUpcoming && (
            <span className="badge absolute top-3 right-3 gap-1 bg-mint-400/15 text-mint-300 ring-1 ring-mint-400/30">
              <span className="h-1.5 w-1.5 rounded-full bg-mint-400" /> Upcoming
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-3 p-5">
          <h3 className="font-display text-lg font-semibold text-slate-50 group-hover:text-electric-300 transition-colors line-clamp-2">
            {event.title}
          </h3>
          <p className="text-sm text-slate-400 line-clamp-2 flex-1">{event.shortDescription}</p>

          <div className="flex flex-col gap-1.5 pt-3 border-t border-white/8 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-royal-400" />
              {dateObj.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-royal-400" /> {event.time}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-royal-400" /> {event.venue}
            </span>
          </div>

          <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-electric-300">
            View details <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
