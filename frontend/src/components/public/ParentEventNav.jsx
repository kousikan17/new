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
    <div className="sticky top-[65px] xl:top-[69px] z-40 w-full overflow-hidden border-b border-[#E8DCC8] bg-[#FFFFFF]/95 backdrop-blur-md shadow-sm">
      <div className="container-page py-2.5 md:py-3">
        <div className="flex justify-center w-full">
          <div className="flex flex-col md:flex-row md:items-center gap-2.5 md:gap-5 min-w-0 max-w-full">
            <div className="text-xs font-semibold tracking-wider text-[#5B4632] uppercase shrink-0 text-center md:text-left">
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
                    className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 border ${
                      isActive
                        ? "border-[#4A3827] bg-[#5B4632] text-[#FFFFFF] shadow-sm"
                        : "border-[#E8DCC8] bg-[#FFFAF2] text-[#5B4632] hover:border-[#C8792C] hover:bg-[#F4D9A0]/60"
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
