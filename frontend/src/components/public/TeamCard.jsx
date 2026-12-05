import { motion } from "framer-motion";
import { Linkedin, Instagram, Github, User } from "lucide-react";
import { resolveImageUrl } from "../../services/api";

export default function TeamCard({ member, index = 0 }) {
  const name = member.full_name || member.name;
  const image = member.profile_image || member.image;
  const position = member.designation || member.position_title || member.position || member.faculty_role;

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index, 6) * 0.05 }}
      className="nexus-card group relative aspect-[3/4] w-full overflow-hidden isolate"
    >
      {/* Profile Image */}
      <div className="absolute inset-0 bg-[#1A1A64]">
        {image ? (
          <img
            src={resolveImageUrl(image)}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2C2A89]/60 to-[#0B0930]">
            <User className="h-16 w-16 text-[#22D3EE]/40" />
          </div>
        )}
      </div>

      {/* Cosmic gradient overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0930] via-[#0B0930]/55 to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-85" />

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col justify-end p-6 text-left">
        <div className="rounded-2xl border border-[#5C49C6]/35 bg-[#0B0930]/75 p-4 backdrop-blur-md transition-colors group-hover:border-[#22D3EE]/50">
          <h3 className="font-display text-lg font-bold text-[#F8FAFC] sm:text-xl truncate">
            {name}
          </h3>
          {position && (
            <p className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-[#22D3EE] truncate">
              {position}
            </p>
          )}
          {member.department && (
            <p className="mt-1 text-xs text-[#A1A1B5] truncate">{member.department}</p>
          )}

          {(member.linkedin || member.instagram || member.github) && (
            <div className="mt-3 flex gap-2 border-t border-[#5C49C6]/25 pt-3">
              {member.linkedin && (
                <a
                  href={member.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${name} on LinkedIn`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#5C49C6]/40 bg-[#1A1A64]/75 text-[#F8FAFC] transition-colors hover:border-[#22D3EE] hover:text-[#22D3EE]"
                >
                  <Linkedin className="h-3.5 w-3.5" />
                </a>
              )}
              {member.instagram && (
                <a
                  href={member.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${name} on Instagram`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#5C49C6]/40 bg-[#1A1A64]/75 text-[#F8FAFC] transition-colors hover:border-[#F43F75] hover:text-[#F43F75]"
                >
                  <Instagram className="h-3.5 w-3.5" />
                </a>
              )}
              {member.github && (
                <a
                  href={member.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${name} on GitHub`}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#5C49C6]/40 bg-[#1A1A64]/75 text-[#F8FAFC] transition-colors hover:border-[#22D3EE] hover:text-[#22D3EE]"
                >
                  <Github className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}
