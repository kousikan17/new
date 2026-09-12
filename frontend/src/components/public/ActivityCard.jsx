import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import { resolveImageUrl } from "../../services/api";

export default function ActivityCard({ activity, index = 0 }) {
  const Icon = Icons[activity.icon] || Icons.Sparkles;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      className="card group overflow-hidden hover:border-electric-500/40 hover:-translate-y-1"
    >
      {activity.image && (
        <div className="h-40 w-full overflow-hidden bg-ink-700">
          <img src={resolveImageUrl(activity.image)} alt={activity.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        </div>
      )}
      <div className="p-6">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-royal-500/15 text-royal-300 transition-colors group-hover:bg-electric-500 group-hover:text-white">
          <Icon className="h-6 w-6" />
        </div>
        <span className="badge bg-white/5 text-slate-400 mb-2">{activity.category}</span>
        <h3 className="font-display text-lg font-semibold text-slate-50 mb-2">{activity.title}</h3>
        <p className="text-sm text-slate-400 line-clamp-3">{activity.description}</p>
      </div>
    </motion.div>
  );
}
