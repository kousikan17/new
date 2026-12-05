import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import { Calendar } from "lucide-react";
import { resolveImageUrl } from "../../services/api";

export default function ActivityCard({ activity, index = 0 }) {
  const iconKey = activity.icon || activity.icon_name;
  const Icon = Icons[iconKey] || Icons.Sparkles;
  const dateObj = activity.date ? new Date(activity.date) : null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index, 6) * 0.06 }}
      className="nexus-card group flex h-full flex-col overflow-hidden"
    >
      {activity.image ? (
        <div className="relative aspect-video w-full overflow-hidden border-b border-[#5C49C6]/25 bg-[#1A1A64]">
          <img
            src={resolveImageUrl(activity.image)}
            alt={activity.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0930]/85 via-transparent to-transparent" />
          <div className="absolute bottom-3 left-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#22D3EE]/40 bg-[#0B0930]/85 text-[#22D3EE] backdrop-blur-md shadow-[0_0_16px_rgba(34,211,238,0.22)]">
            <Icon className="h-5 w-5" />
          </div>
        </div>
      ) : (
        <div className="px-6 pt-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#5C49C6]/45 bg-[#453AA4]/25 text-[#22D3EE] shadow-[0_0_18px_rgba(34,211,238,0.18)]">
            <Icon className="h-6 w-6" />
          </div>
        </div>
      )}

      <div className="flex flex-1 flex-col p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          {activity.category && (
            <span className="rounded-full border border-[#5C49C6]/45 bg-[#1A1A64]/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#22D3EE]">
              {activity.category}
            </span>
          )}
          {dateObj && (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#A1A1B5]">
              <Calendar className="h-3.5 w-3.5 text-[#5C49C6]" />
              {dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </span>
          )}
        </div>

        <h3 className="font-display mb-2.5 text-xl font-bold text-[#F8FAFC] transition-colors group-hover:text-[#22D3EE]">
          {activity.title}
        </h3>
        <p className="line-clamp-4 text-sm leading-relaxed text-[#A1A1B5]">
          {activity.description}
        </p>
      </div>
    </motion.article>
  );
}
