import { motion } from "framer-motion";
import { Award, Trophy } from "lucide-react";
import { resolveImageUrl } from "../../services/api";

export default function AchievementCard({ achievement, index = 0, featured = false }) {
  const Icon = featured ? Trophy : Award;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className={`group editorial-card flex flex-col sm:flex-row overflow-hidden hover:border-spider-red/50 p-0 bg-spider-navy border ${
        featured ? "border-spider-red/30 shadow-[0_0_30px_rgba(225,6,0,0.15)] hover:shadow-[0_0_40px_rgba(225,6,0,0.25)]" : "border-spider-blue/20 shadow-[0_0_20px_rgba(0,87,184,0.1)] hover:shadow-[0_0_30px_rgba(0,168,255,0.15)] hover:border-spider-blue-bright/50"
      }`}
    >
      <div className={`shrink-0 overflow-hidden bg-spider-black border-r border-spider-blue/20 relative ${featured ? "h-64 sm:h-auto sm:w-80" : "h-48 sm:h-auto sm:w-64"}`}>
        {achievement.achievement_image ? (
          <img src={resolveImageUrl(achievement.achievement_image)} alt={achievement.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 opacity-80 mix-blend-luminosity group-hover:mix-blend-normal group-hover:opacity-100" />
        ) : (
          <div className={`flex h-full w-full items-center justify-center bg-spider-black ${featured ? 'text-spider-red' : 'text-spider-blue-bright'}`}>
            <Icon className={featured ? "h-16 w-16 opacity-50 drop-shadow-[0_0_10px_rgba(225,6,0,0.5)]" : "h-12 w-12 opacity-50 drop-shadow-[0_0_10px_rgba(0,168,255,0.5)]"} />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-spider-navy/80 sm:hidden" />
      </div>
      <div className="flex flex-1 flex-col gap-4 p-8 sm:p-10 justify-center">
        <div className="flex flex-wrap items-center gap-3">
          {featured && (
            <span className="badge bg-spider-red/10 border-spider-red/50 text-spider-red gap-1 font-bold shadow-[0_0_10px_rgba(225,6,0,0.2)]">
              <Trophy className="h-3 w-3" /> Featured
            </span>
          )}
          <span className={`badge ${featured ? 'bg-spider-red/5 border-spider-red/20' : 'bg-spider-blue/5 border-spider-blue/20'} text-spider-white font-bold`}>{achievement.year}</span>
          <span className="badge bg-transparent border-spider-blue/10 text-spider-muted">{achievement.category}</span>
        </div>
        <h3 className={`font-display font-bold uppercase tracking-tight text-spider-white group-hover:text-spider-red transition-colors ${featured ? "text-3xl sm:text-4xl" : "text-2xl"}`}>{achievement.title}</h3>
        <p className={`text-spider-muted font-body leading-relaxed ${featured ? "text-lg" : "text-base"}`}>{achievement.description}</p>
      </div>
    </motion.div>
  );
}
