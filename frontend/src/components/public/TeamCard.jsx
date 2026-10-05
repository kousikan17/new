import { motion } from "framer-motion";
import { Linkedin, Instagram, Github, User } from "lucide-react";
import { resolveImageUrl } from "../../services/api";

export default function TeamCard({ member, index = 0 }) {
  const name = member.full_name || member.name;
  const image = member.profile_image || member.image;
  const position = member.designation || member.position_title || member.position || member.faculty_role;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="group relative aspect-[3/4] w-full overflow-hidden rounded-[24px] bg-spider-navy isolate border border-spider-blue/20 hover:border-spider-blue/50"
    >
      {/* Background Image */}
      <div className="absolute inset-0">
        {image ? (
          <img
            src={resolveImageUrl(image)}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 opacity-80 mix-blend-luminosity group-hover:mix-blend-normal group-hover:opacity-100"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-spider-blue/10 text-spider-blue-bright">
            <User className="h-16 w-16 opacity-50" />
          </div>
        )}
      </div>

      {/* Gradients */}
      <div className="absolute inset-0 bg-gradient-to-t from-spider-black via-spider-black/40 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-60" />
      
      {/* Content */}
      <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-8 z-10 text-left">
        <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-spider-white mb-1">{name}</h3>
        <p className="text-sm sm:text-base font-semibold tracking-wider uppercase text-spider-blue-bright mb-2">{position}</p>
        
        {member.department && <p className="text-xs text-spider-muted uppercase tracking-widest">{member.department}</p>}
        
        {/* Social Links hidden by default, slide up on hover */}
        <div className="mt-6 flex gap-3 overflow-hidden">
          <div className="flex gap-3 translate-y-8 opacity-0 transition-all duration-500 ease-out group-hover:translate-y-0 group-hover:opacity-100">
            {member.linkedin && (
              <a href={member.linkedin} target="_blank" rel="noreferrer" aria-label={`${name} on LinkedIn`} className="flex h-10 w-10 items-center justify-center rounded-full bg-spider-blue/10 text-spider-white backdrop-blur-md hover:bg-spider-blue hover:text-spider-white transition-colors border border-spider-blue/30">
                <Linkedin className="h-4 w-4" />
              </a>
            )}
            {member.instagram && (
              <a href={member.instagram} target="_blank" rel="noreferrer" aria-label={`${name} on Instagram`} className="flex h-10 w-10 items-center justify-center rounded-full bg-spider-blue/10 text-spider-white backdrop-blur-md hover:bg-spider-blue hover:text-spider-white transition-colors border border-spider-blue/30">
                <Instagram className="h-4 w-4" />
              </a>
            )}
            {member.github && (
              <a href={member.github} target="_blank" rel="noreferrer" aria-label={`${name} on GitHub`} className="flex h-10 w-10 items-center justify-center rounded-full bg-spider-blue/10 text-spider-white backdrop-blur-md hover:bg-spider-blue hover:text-spider-white transition-colors border border-spider-blue/30">
                <Github className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
