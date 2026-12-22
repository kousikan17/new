import { useEffect, useRef } from "react";

export default function EventSectionNav({ sections, activeSection, onSelect }) {
  const navRef = useRef(null);

  useEffect(() => {
    if (!activeSection || !navRef.current) return;
    const activeElement = navRef.current.querySelector(`[data-section="${activeSection}"]`);
    activeElement?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [activeSection]);

  return (
    <nav
      aria-label="Event sections"
      className="sticky top-[65px] xl:top-[69px] z-40 border-y border-[#E8DCC8] bg-[#FFFAF2]/95 shadow-sm backdrop-blur-md"
    >
      <div className="container-page py-3">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3" ref={navRef}>
          {sections.map((section) => {
            const isActive = activeSection === section.id;
            return (
              <button
                key={section.id}
                type="button"
                data-section={section.id}
                aria-current={isActive ? "location" : undefined}
                onClick={() => onSelect(section.id)}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                  isActive
                    ? "border-[#5B4632] bg-[#5B4632] text-[#FFFFFF] shadow-sm"
                    : "border-[#E8DCC8] bg-[#FFFFFF] text-[#5B4632] hover:border-[#C8792C] hover:bg-[#F4D9A0]/40"
                }`}
              >
                {section.label}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
