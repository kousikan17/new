import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import { resolveImageUrl } from "../../services/api";

export default function ActivityCard({ activity, index = 0 }) {
  const Icon = Icons[activity.icon_name] || Icons.Sparkles;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="group editorial-card p-0 overflow-hidden flex flex-col h-full bg-spider-navy border border-spider-blue/20 hover:border-spider-blue-bright/50 transition-colors shadow-[0_0_15px_rgba(0,87,184,0.1)] hover:shadow-[0_0_30px_rgba(0,168,255,0.2)]"
    >
      {activity.image ? (
        <div className="relative aspect-video w-full overflow-hidden border-b border-spider-blue/20">
          <img src={resolveImageUrl(activity.image)} alt={activity.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 mix-blend-luminosity opacity-80 group-hover:mix-blend-normal group-hover:opacity-100" />
          <div className="absolute inset-0 bg-gradient-to-t from-spider-navy to-transparent opacity-80" />
          <div className="absolute top-4 left-4 h-14 w-14 rounded-full bg-spider-black flex items-center justify-center border border-spider-blue/30 text-spider-blue-bright shadow-[0_0_15px_rgba(0,168,255,0.3)]">
            <Icon className="h-6 w-6" />
          </div>
        </div>
      ) : (
        <div className="pt-8 px-8 pb-4">
          <div className="h-16 w-16 rounded-full bg-spider-blue/10 border border-spider-blue/30 flex items-center justify-center text-spider-blue-bright mb-2 shadow-[0_0_15px_rgba(0,168,255,0.2)]">
            <Icon className="h-8 w-8" />
          </div>
        </div>
      )}
      
      <div className="p-8 flex flex-col flex-grow">
        <span className="badge bg-spider-blue/10 border-spider-blue/20 text-spider-muted mb-4 uppercase tracking-widest text-[10px] w-fit font-bold">{activity.category}</span>
        <h3 className="font-display text-3xl font-bold uppercase tracking-tight text-spider-white mb-4 group-hover:text-spider-blue-bright transition-colors">{activity.title}</h3>
        <p className="text-spider-muted font-body leading-relaxed line-clamp-4">{activity.description}</p>
      </div>
    </motion.div>
  );
}
