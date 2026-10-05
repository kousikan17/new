import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { resolveImageUrl } from "../../services/api";

export default function EventCard({ event, index = 0 }) {
  const [imageError, setImageError] = useState(false);

  const dateObj = event.date ? new Date(event.date) : null;
  const day = dateObj ? dateObj.getDate() : "--";
  const month = dateObj ? dateObj.toLocaleString("en-US", { month: "short" }).toUpperCase() : "TBD";

  const status = event.status || (dateObj && dateObj < new Date() ? 'completed' : 'upcoming');
  const isRegistrationOpen = event.status === 'registration_open';

  const categoryName = event.event_category?.name || event.category || "EVENT";
  const catUpper = categoryName.toUpperCase();
  
  let badgeStyle = "border-spider-blue/30 bg-spider-navy/70 text-spider-white";
  if (catUpper.includes("TECHNICAL") && !catUpper.includes("NON")) {
    badgeStyle = "border-spider-blue-bright/40 bg-spider-blue-bright/10 text-spider-blue-bright shadow-[0_0_8px_rgba(0,168,255,0.15)]";
  } else if (catUpper.includes("NON-TECHNICAL")) {
    badgeStyle = "border-purple-500/40 bg-purple-500/10 text-purple-300 shadow-[0_0_8px_rgba(168,85,247,0.15)]";
  } else if (catUpper.includes("WORKSHOP")) {
    badgeStyle = "border-blue-400/40 bg-blue-500/10 text-blue-300 shadow-[0_0_8px_rgba(59,130,246,0.15)]";
  } else if (catUpper.includes("COMPETITION")) {
    badgeStyle = "border-spider-red/40 bg-spider-red/10 text-spider-red shadow-[0_0_8px_rgba(225,6,0,0.15)]";
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      className="h-full group relative"
    >
      <Link
        to={`/event/${event.slug}`}
        className="relative flex w-full flex-col overflow-hidden rounded-[16px] border border-spider-blue/20 bg-spider-navy transition-all duration-300 hover:-translate-y-1 hover:border-spider-blue-bright/50 hover:shadow-[0_8px_30px_rgba(0,168,255,0.12)]"
        style={{ aspectRatio: "3/4" }}
      >
        {/* Subtle internal gradient */}
        <div className="absolute inset-0 z-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />

        {/* Image Section (Top 65%) */}
        <div className="relative h-[65%] w-full overflow-hidden bg-[#07111F]">
          {event.event_image && !imageError ? (
            <img
              src={resolveImageUrl(event.event_image)}
              alt={event.title}
              onError={() => setImageError(true)}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center opacity-20">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-spider-blue-bright"><circle cx="12" cy="12" r="10"/><path d="M12 2v20"/><path d="M2 12h20"/><path d="m19.07 4.93-14.14 14.14"/><path d="m4.93 4.93 14.14 14.14"/></svg>
            </div>
          )}
          
          {/* Subtle gradient at the bottom of the image for text readability if needed */}
          <div className="absolute inset-0 bg-gradient-to-t from-spider-navy via-spider-navy/20 to-transparent opacity-80 mix-blend-multiply" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-spider-navy to-transparent opacity-90" />
          
          {/* Category Badges over Image */}
          <div className="absolute top-4 left-4 right-4 flex flex-wrap items-start justify-between gap-2 z-10">
            <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider backdrop-blur-md ${badgeStyle}`}>
              {categoryName}
            </span>
            <div className="flex gap-2">
              {isRegistrationOpen && (
                <span className="shrink-0 rounded-full border border-spider-red/50 bg-spider-red/20 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-spider-white shadow-[0_0_8px_rgba(225,6,0,0.25)] backdrop-blur-md">
                  REGISTER
                </span>
              )}
              {!isRegistrationOpen && status === 'completed' && (
                <span className="shrink-0 rounded-full border border-spider-light-gray/20 bg-spider-navy/80 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-spider-muted backdrop-blur-md">
                  COMPLETED
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Content Section (Bottom 35%) */}
        <div className="relative z-10 flex flex-1 flex-col justify-between p-4 sm:p-5 bg-spider-navy">
          {/* Title */}
          <div className="mb-2 w-full">
            <h3 
              className="font-display text-xl sm:text-2xl font-bold italic leading-tight tracking-tight text-spider-white transition-colors group-hover:text-spider-blue-bright"
              style={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                overflowWrap: "anywhere",
                paddingTop: "2px"
              }}
            >
              {event.title}
            </h3>
          </div>

          {/* Date & Location */}
          <div className="mt-auto flex items-center justify-between border-t border-spider-blue/10 pt-3">
            <div className="flex items-center gap-1.5 min-w-0 pr-3">
              <svg className="w-3.5 h-3.5 shrink-0 text-spider-blue-bright" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              <span className="truncate text-[10px] font-semibold uppercase tracking-wider text-spider-muted sm:text-xs">
                {event.venue || "TBD"}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <svg className="w-3.5 h-3.5 text-spider-blue-bright" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-spider-light-gray sm:text-xs">
                {day} {month}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

