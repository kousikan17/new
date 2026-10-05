import { useEffect, useState, useMemo } from "react";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import EmptyState from "../../components/public/EmptyState";
import SEO from "../../components/public/SEO";
import { publicApi } from "../../services/api";
import { CalendarX2 } from "lucide-react";
import EventCard from "../../components/public/EventCard";
import { WebBackground, SpiderGlow, WebCorner } from "../../components/public/SpiderWebs";

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    publicApi.getEvents("All")
      .then((res) => {
        setEvents(res.data?.data || []);
      })
      .catch(() => setError("We couldn't load events right now."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const groupedEvents = useMemo(() => {
    const groups = {};
    events.forEach(event => {
      let cat = (event.event_category?.name || event.category || "OTHER EVENTS").toUpperCase();
      
      if (cat === "TECHNICAL") cat = "TECHNICAL EVENTS";
      if (cat === "NON-TECHNICAL") cat = "NON-TECHNICAL EVENTS";
      if (cat === "WORKSHOP") cat = "WORKSHOPS";
      if (cat === "COMPETITION") cat = "COMPETITIONS";
      
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(event);
    });
    
    return groups;
  }, [events]);

  const categoryOrder = [
    "TECHNICAL EVENTS", 
    "NON-TECHNICAL EVENTS", 
    "WORKSHOPS", 
    "COMPETITIONS", 
    "OTHER EVENTS"
  ];
  
  const allCategories = [
    ...categoryOrder.filter(c => groupedEvents[c] && groupedEvents[c].length > 0),
    ...Object.keys(groupedEvents).filter(c => !categoryOrder.includes(c))
  ];

  return (
    <>
      <SEO title="Events" description="Explore upcoming events, competitions, workshops and activities hosted by CTUG Association." />

      {/* Hero Section */}
      <section className="relative flex flex-col justify-center overflow-hidden bg-spider-navy pt-16 pb-6 lg:pt-20 lg:pb-8">
        <WebBackground />
        <SpiderGlow color="blue" className="top-0 left-1/4 w-[400px] h-[400px] opacity-10" />
        <WebCorner className="top-0 right-0 rotate-90 text-spider-red opacity-10" />
        
        <div className="container-page relative z-10 flex flex-col">
          <h1 className="font-display text-4xl font-bold uppercase tracking-tighter text-spider-white drop-shadow-[0_0_16px_rgba(225,6,0,0.2)] sm:text-5xl lg:text-6xl italic">
            CTUG <span className="text-spider-red">EVENTS</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm text-spider-light-gray sm:text-base">
            Explore all events, competitions, workshops and activities.
          </p>
        </div>
      </section>

      {/* Events Grid Section */}
      <section className="relative min-h-[50vh] bg-spider-black py-8 lg:py-12">
        <SpiderGlow color="red" className="bottom-0 right-1/4 w-[400px] h-[400px] opacity-[0.03]" />
        
        <div className="container-page relative z-20 mx-auto max-w-[1240px]">
          {loading ? (
            <div className="py-24"><Loader label="Loading events..." /></div>
          ) : error ? (
            <div className="py-24"><ErrorState message={error} onRetry={load} /></div>
          ) : allCategories.length === 0 ? (
            <div className="py-24"><EmptyState icon={CalendarX2} title="No events found" message="There are currently no events available." /></div>
          ) : (
            <div className="flex flex-col gap-16 sm:gap-24">
              {allCategories.map((category) => (
                <div key={category} className="flex flex-col relative z-30">
                  {/* Category Header */}
                  <div className="mb-6 flex flex-col">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-spider-blue-bright font-display text-xl sm:text-2xl">✦</span>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-tight text-spider-white italic">
                        {category}
                      </h2>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-spider-muted shrink-0">
                        {groupedEvents[category].length} {groupedEvents[category].length === 1 ? 'EVENT' : 'EVENTS'}
                      </span>
                      <div className="h-px bg-spider-blue/20 flex-1 max-w-[400px]" />
                    </div>
                  </div>

                  {/* Category Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8 justify-start">
                    {groupedEvents[category].map((event, index) => (
                      <div key={event.id} className="min-w-0">
                         <EventCard event={event} index={index} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
