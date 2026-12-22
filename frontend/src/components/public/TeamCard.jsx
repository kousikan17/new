import { motion } from "framer-motion";
import { Linkedin, Instagram, Github, User } from "lucide-react";
import { resolveImageUrl } from "../../services/api";

export default function TeamCard({ member, index = 0 }) {
  const name = member.full_name || member.name;
  const image = member.profile_image || member.image;
  const position = member.designation || member.position_title || member.position || member.faculty_role;

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.04 }}
      className="nexus-card group flex flex-col overflow-hidden"
    >
      {/* Profile Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#E8DCC8] bg-[#F4D9A0]/35">
        {image ? (
          <img
            src={resolveImageUrl(image)}
            alt={name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#F4D9A0]/40">
            <User className="h-16 w-16 text-[#5B4632]/50" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-5 text-left">
        <div>
          <h3 className="font-display text-lg font-bold text-[#5B4632] sm:text-xl truncate">
            {name}
          </h3>
          {position && (
            <p className="mt-1 inline-block rounded-full border border-[#DFC080] bg-[#F4D9A0]/70 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#5B4632] truncate max-w-full">
              {position}
            </p>
          )}
          {member.department && (
            <p className="mt-2 text-xs text-[#756B60] truncate">{member.department}</p>
          )}
        </div>

        {(member.linkedin || member.instagram || member.github) && (
          <div className="mt-4 flex gap-2 border-t border-[#E8DCC8] pt-3">
            {member.linkedin && (
              <a
                href={member.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label={`${name} on LinkedIn`}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E8DCC8] bg-[#FFFAF2] text-[#5B4632] transition-colors hover:border-[#C8792C] hover:bg-[#F4D9A0] hover:text-[#29231D]"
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
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E8DCC8] bg-[#FFFAF2] text-[#5B4632] transition-colors hover:border-[#C8792C] hover:bg-[#F4D9A0] hover:text-[#29231D]"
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
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E8DCC8] bg-[#FFFAF2] text-[#5B4632] transition-colors hover:border-[#C8792C] hover:bg-[#F4D9A0] hover:text-[#29231D]"
              >
                <Github className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}
      </div>
    </motion.article>
  );
}
