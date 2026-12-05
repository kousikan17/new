import { motion } from "framer-motion";
import { Award, Trophy, Users, Calendar } from "lucide-react";
import { resolveImageUrl } from "../../services/api";

export default function AchievementCard({ achievement, index = 0, featured = false }) {
  const Icon = featured ? Trophy : Award;
  const imgSrc = achievement.image || achievement.achievement_image;
  const teamText = achievement.team || achievement.team_person;
  const displayDate = achievement.date
    ? new Date(achievement.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : achievement.year;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index, 5) * 0.06 }}
      className={`nexus-card group flex flex-col overflow-hidden sm:flex-row ${
        featured ? "border-[#22D3EE]/45 shadow-[0_0_36px_rgba(34,211,238,0.14)]" : ""
      }`}
    >
      <div
        className={`relative shrink-0 overflow-hidden bg-[#1A1A64] ${
          featured ? "h-56 sm:h-auto sm:w-80" : "h-48 sm:h-auto sm:w-64"
        }`}
      >
        {imgSrc ? (
          <img
            src={resolveImageUrl(imgSrc)}
            alt={achievement.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2C2A89]/60 to-[#0B0930]">
            <Icon className={featured ? "h-14 w-14 text-[#22D3EE]/70" : "h-11 w-11 text-[#5C49C6]/80"} />
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0930]/60 via-transparent to-transparent" />
      </div>

      <div className="flex flex-1 flex-col justify-center gap-3 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2.5">
          {featured && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F43F75]/55 bg-[#F43F75]/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#F8FAFC]">
              <Trophy className="h-3 w-3 text-[#F43F75]" /> Featured
            </span>
          )}
          {displayDate && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5C49C6]/45 bg-[#1A1A64]/75 px-3 py-1 text-[11px] font-semibold text-[#22D3EE]">
              <Calendar className="h-3 w-3" /> {displayDate}
            </span>
          )}
          {achievement.category && (
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-[#A1A1B5]">
              {achievement.category}
            </span>
          )}
          {(achievement.award || achievement.position) && (
            <span className="rounded-full border border-[#22D3EE]/40 bg-[#22D3EE]/10 px-3 py-1 text-[11px] font-semibold text-[#22D3EE]">
              {achievement.award || achievement.position}
            </span>
          )}
        </div>

        <h3
          className={`font-display font-bold text-[#F8FAFC] transition-colors group-hover:text-[#22D3EE] ${
            featured ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
          }`}
        >
          {achievement.title}
        </h3>

        <p className="text-sm sm:text-base leading-relaxed text-[#A1A1B5]">
          {achievement.description}
        </p>

        {teamText && (
          <div className="mt-1 flex items-center gap-2 text-xs font-medium text-[#F8FAFC]/85">
            <Users className="h-3.5 w-3.5 text-[#5C49C6]" />
            <span>{teamText}</span>
          </div>
        )}
      </div>
    </motion.article>
  );
}
