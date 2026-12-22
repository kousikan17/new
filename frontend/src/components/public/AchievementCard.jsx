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
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35, delay: Math.min(index, 5) * 0.04 }}
      className={`nexus-card group flex flex-col overflow-hidden sm:flex-row ${
        featured ? "border-[#C8792C]/65 shadow-[0_12px_30px_-8px_rgba(200,121,44,0.18)]" : ""
      }`}
    >
      <div
        className={`relative shrink-0 overflow-hidden bg-[#F4D9A0]/35 border-b sm:border-b-0 sm:border-r border-[#E8DCC8] ${
          featured ? "h-56 sm:h-auto sm:w-80" : "h-48 sm:h-auto sm:w-64"
        }`}
      >
        {imgSrc ? (
          <img
            src={resolveImageUrl(imgSrc)}
            alt={achievement.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#F4D9A0]/45">
            <Icon className={featured ? "h-14 w-14 text-[#5B4632]" : "h-11 w-11 text-[#5B4632]/80"} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-center gap-3 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2.5">
          {featured && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B56A22] bg-[#C8792C] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#29231D]">
              <Trophy className="h-3 w-3 text-[#29231D]" /> Featured
            </span>
          )}
          {displayDate && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DFC080] bg-[#F4D9A0] px-3 py-1 text-[11px] font-semibold text-[#5B4632]">
              <Calendar className="h-3 w-3" /> {displayDate}
            </span>
          )}
          {achievement.category && (
            <span className="rounded-full border border-[#E8DCC8] bg-[#FFFAF2] px-3 py-1 text-[11px] font-medium text-[#756B60]">
              {achievement.category}
            </span>
          )}
          {(achievement.award || achievement.position) && (
            <span className="rounded-full border border-[#5B4632]/25 bg-[#5B4632] px-3 py-1 text-[11px] font-semibold text-[#FFFFFF]">
              {achievement.award || achievement.position}
            </span>
          )}
        </div>

        <h3
          className={`font-display font-bold text-[#5B4632] transition-colors group-hover:text-[#C8792C] ${
            featured ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
          }`}
        >
          {achievement.title}
        </h3>

        <p className="text-sm sm:text-base leading-relaxed text-[#756B60]">
          {achievement.description}
        </p>

        {teamText && (
          <div className="mt-1 flex items-center gap-2 text-xs font-semibold text-[#5B4632]">
            <Users className="h-3.5 w-3.5 text-[#C8792C]" />
            <span>{teamText}</span>
          </div>
        )}
      </div>
    </motion.article>
  );
}
