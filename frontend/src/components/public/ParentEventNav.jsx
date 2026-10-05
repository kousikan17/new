import { useEffect, useState, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { publicApi } from "../../services/api";

export default function ParentEventNav({ activeSlug }) {
  const [parentEvents, setParentEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  const navRef = useRef(null);

  useEffect(() => {
    publicApi.getParentEvents()
      .then((res) => {
        // publicApi returns { data: { success: true, data: [...] } }
        setParentEvents(res.data?.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const isEventsPage = location.pathname === "/events" || location.pathname === "/events/";

  // Scroll active tab into view horizontally in the nav
  useEffect(() => {
    if (!activeSlug || !navRef.current) return;
    const activeEl = navRef.current.querySelector(`[data-slug="${activeSlug}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [activeSlug]);

  if (loading || parentEvents.length === 0) return null;

  return (
    <div className="w-full border-b border-spider-blue/20 bg-spider-navy overflow-hidden sticky top-[68px] xl:top-[73px] z-40 transition-all shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
      <div className="container-page py-2 md:py-3">
        <div className="flex justify-center w-full">
          <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-6 min-w-0 max-w-full">
            <div className="text-xs font-semibold tracking-wider text-spider-muted uppercase shrink-0 text-center md:text-left">
              Event Sections
            </div>
            <div ref={navRef} className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-thin min-w-0 px-1">
              {parentEvents.map((pe) => {
                const isActive = isEventsPage 
                  ? activeSlug === pe.slug 
                  : location.pathname === `/events/${pe.slug}`;

                const handleClick = (e) => {
                  if (isEventsPage) {
                    e.preventDefault();
                    navigate(`/events#${pe.slug}`, { replace: true });
                    const el = document.getElementById(`parent-event-${pe.slug}`);
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth' });
                    }
                  }
                };

                return (
                  <Link
                    key={pe.id}
                    to={`/events/${pe.slug}`}
                    onClick={handleClick}
                    data-slug={pe.slug}
                    className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 ${
                      isActive 
                        ? "bg-spider-blue text-spider-white shadow-[0_0_15px_rgba(0,168,255,0.5)] border border-spider-blue-bright" 
                        : "text-spider-muted border border-transparent hover:text-spider-white hover:bg-spider-blue/10 hover:border-spider-blue/30"
                    }`}
                  >
                    {pe.title}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
