import { motion } from "framer-motion";
import { Linkedin, Instagram, Github, User } from "lucide-react";
import { resolveImageUrl } from "../../services/api";

export default function TeamCard({ member, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay: index * 0.05 }}
      className="card group flex flex-col items-center p-6 text-center hover:border-electric-500/40"
    >
      <div className="relative mb-4 h-28 w-28 overflow-hidden rounded-full bg-ink-700 ring-4 ring-white/5 transition-all duration-300 group-hover:ring-electric-500/30 group-hover:shadow-glow">
        {member.image ? (
          <img
            src={resolveImageUrl(member.image)}
            alt={member.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-600">
            <User className="h-10 w-10" />
          </div>
        )}
      </div>
      <h3 className="font-display text-base font-semibold text-slate-50">{member.name}</h3>
      <p className="text-sm font-medium text-electric-300">{member.position}</p>
      {member.department && <p className="mt-0.5 text-xs text-slate-500">{member.department}</p>}
      {member.bio && <p className="mt-3 text-xs text-slate-400 line-clamp-3">{member.bio}</p>}

      {(member.linkedin || member.instagram || member.github) && (
        <div className="mt-4 flex gap-2">
          {member.linkedin && (
            <a href={member.linkedin} target="_blank" rel="noreferrer" aria-label={`${member.name} on LinkedIn`} className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-slate-400 hover:bg-electric-500 hover:text-white transition-colors">
              <Linkedin className="h-4 w-4" />
            </a>
          )}
          {member.instagram && (
            <a href={member.instagram} target="_blank" rel="noreferrer" aria-label={`${member.name} on Instagram`} className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-slate-400 hover:bg-electric-500 hover:text-white transition-colors">
              <Instagram className="h-4 w-4" />
            </a>
          )}
          {member.github && (
            <a href={member.github} target="_blank" rel="noreferrer" aria-label={`${member.name} on GitHub`} className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-slate-400 hover:bg-electric-500 hover:text-white transition-colors">
              <Github className="h-4 w-4" />
            </a>
          )}
        </div>
      )}
    </motion.div>
  );
}
