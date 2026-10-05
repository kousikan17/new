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
      className="sticky top-[69px] lg:top-[73px] z-40 border-y border-spider-blue/20 bg-spider-navy/95 shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-md"
    >
      <div className="container-page py-2.5 sm:py-4">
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
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-spider-blue-bright focus-visible:ring-offset-2 focus-visible:ring-offset-spider-navy sm:px-4 sm:py-2 ${
                  isActive
                    ? "border-spider-blue-bright bg-spider-blue text-spider-white shadow-[0_0_15px_rgba(0,168,255,0.45)]"
                    : "border-spider-blue/10 text-spider-muted hover:border-spider-blue/30 hover:bg-spider-blue/10 hover:text-spider-white"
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
