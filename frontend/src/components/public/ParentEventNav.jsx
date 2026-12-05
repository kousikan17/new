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
    publicApi
      .getParentEvents()
      .then((res) => setParentEvents(res.data?.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const isEventsPage = location.pathname === "/events" || location.pathname === "/events/";

  useEffect(() => {
    if (!activeSlug || !navRef.current) return;
    const activeEl = navRef.current.querySelector(`[data-slug="${activeSlug}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [activeSlug]);

  if (loading || parentEvents.length === 0) return null;

  return (
    <div className="sticky top-[65px] xl:top-[69px] z-40 w-full overflow-hidden border-b border-[#5C49C6]/30 bg-[#0B0930]/92 backdrop-blur-xl shadow-[0_12px_36px_rgba(11,9,48,0.65)]">
      <div className="container-page py-2.5 md:py-3">
        <div className="flex justify-center w-full">
          <div className="flex flex-col md:flex-row md:items-center gap-2.5 md:gap-5 min-w-0 max-w-full">
            <div className="text-xs font-semibold tracking-wider text-[#22D3EE] uppercase shrink-0 text-center md:text-left">
              Event Series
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
                      el.scrollIntoView({ behavior: "smooth" });
                    }
                  }
                };

                return (
                  <Link
                    key={pe.id}
                    to={`/events/${pe.slug}`}
                    onClick={handleClick}
                    data-slug={pe.slug}
                    className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 border ${
                      isActive
                        ? "border-[#22D3EE] bg-[#453AA4] text-[#F8FAFC] shadow-[0_0_16px_rgba(34,211,238,0.3)]"
                        : "border-transparent text-[#A1A1B5] hover:text-[#F8FAFC] hover:bg-[#1A1A64]/65 hover:border-[#5C49C6]/45"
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
