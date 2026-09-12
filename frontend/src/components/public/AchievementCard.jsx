import { motion } from "framer-motion";
import { Award, Trophy } from "lucide-react";
import { resolveImageUrl } from "../../services/api";

export default function AchievementCard({ achievement, index = 0, align = "left", featured = false }) {
  const Icon = featured ? Trophy : Award;

  return (
    <motion.div
      initial={{ opacity: 0, x: align === "left" ? -30 : 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      className={`card flex flex-col sm:flex-row gap-5 overflow-hidden hover:border-electric-500/40 ${
        featured ? "p-6 ring-1 ring-gold-400/30 bg-gradient-to-br from-ink-800 to-ink-700" : "p-5"
      }`}
    >
      <div className={`shrink-0 overflow-hidden rounded-xl bg-ink-700 ${featured ? "h-48 sm:h-auto sm:w-56" : "h-40 sm:h-auto sm:w-40"}`}>
        {achievement.image ? (
          <img src={resolveImageUrl(achievement.image)} alt={achievement.title} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gold-400/15 to-royal-500/15 text-gold-300">
            <Icon className={featured ? "h-12 w-12" : "h-8 w-8"} />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 justify-center">
        <div className="flex items-center gap-2">
          {featured && (
            <span className="badge bg-gold-400/15 text-gold-300 gap-1">
              <Trophy className="h-3 w-3" /> Featured
            </span>
          )}
          <span className="badge bg-gold-400/15 text-gold-300 font-bold">{achievement.year}</span>
          <span className="badge bg-white/5 text-slate-400">{achievement.category}</span>
        </div>
        <h3 className={`font-display font-semibold text-slate-50 ${featured ? "text-xl" : "text-base"}`}>{achievement.title}</h3>
        <p className={`text-slate-400 ${featured ? "text-sm" : "text-sm line-clamp-3"}`}>{achievement.description}</p>
      </div>
    </motion.div>
  );
}
