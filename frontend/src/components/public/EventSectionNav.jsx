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
      className="sticky top-[65px] xl:top-[69px] z-40 border-y border-[#5C49C6]/30 bg-[#0B0930]/92 shadow-[0_12px_36px_rgba(11,9,48,0.6)] backdrop-blur-xl"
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
                className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
                  isActive
                    ? "border-[#22D3EE] bg-[#453AA4] text-[#F8FAFC] shadow-[0_0_18px_rgba(34,211,238,0.3)]"
                    : "border-[#5C49C6]/25 bg-[#1A1A64]/45 text-[#A1A1B5] hover:border-[#22D3EE]/50 hover:text-[#F8FAFC]"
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
