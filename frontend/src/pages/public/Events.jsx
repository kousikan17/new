import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { CalendarX2, Search, Sparkles, X } from "lucide-react";
import ErrorState from "../../components/public/ErrorState";
import EmptyState from "../../components/public/EmptyState";
import SEO from "../../components/public/SEO";
import EventCard from "../../components/public/EventCard";
import ParentEventNav from "../../components/public/ParentEventNav";
import { CardGridSkeleton } from "../../components/public/Skeletons";
import { AmbientGlow, CosmicGrid } from "../../components/public/CosmicBackdrop";
import { publicApi } from "../../services/api";

export default function Events() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get("category") || "All";

  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCat);

  useEffect(() => {
    const paramCat = searchParams.get("category");
    if (paramCat) setSelectedCategory(paramCat);
  }, [searchParams]);

  const load = () => {
    setLoading(true);
    setError(null);
    Promise.all([
      publicApi.getEvents("All"),
      publicApi.getParentEvents(),
      publicApi.getEventCategories(),
    ])
      .then(([eventsRes, parentsRes, catsRes]) => {
        const allEvents = eventsRes.data?.data || [];
        const standaloneEvents = allEvents.filter((e) => !e.parent_event_id);

        const parentEvents = parentsRes.data?.data || [];
        const mappedParents = parentEvents.map((p) => ({
          ...p,
          event_image: p.image,
          is_parent_event: true,
          category: "Flagship Series",
          status: "upcoming",
        }));

        setEvents([...mappedParents, ...standaloneEvents]);
        setCategories(catsRes.data?.data || []);
      })
      .catch(() => setError("We couldn't load events right now."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // Build available filter chips from real categories + existing event categories
  const filterTabs = useMemo(() => {
    const map = new Map();
    map.set("all", { key: "All", label: "All Events" });

    categories.forEach((c) => {
      const slug = (c.slug || c.name || "").toLowerCase();
      if (slug) map.set(slug, { key: c.slug || c.name, label: c.name });
    });

    events.forEach((e) => {
      const name = e.event_category?.name || e.category;
      const slug = (e.event_category?.slug || name || "").toLowerCase();
      if (slug && !map.has(slug)) {
        map.set(slug, { key: e.event_category?.slug || name, label: name });
      }
    });

    return Array.from(map.values());
  }, [categories, events]);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    const sel = selectedCategory.toLowerCase();

    return events.filter((e) => {
      if (sel !== "all") {
        const catSlug = (e.event_category?.slug || "").toLowerCase();
        const catName = (e.event_category?.name || e.category || "").toLowerCase();
        if (catSlug !== sel && catName !== sel) return false;
      }

      if (q) {
        const haystack = `${e.title || ""} ${e.short_description || ""} ${e.venue || ""} ${e.event_category?.name || e.category || ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [events, selectedCategory, search]);

  const groupedEvents = useMemo(() => {
    const groups = {};
    filteredEvents.forEach((event) => {
      const cat = (event.event_category?.name || event.category || "Other Events").trim();
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(event);
    });
    return groups;
  }, [filteredEvents]);

  const selectCategory = (key) => {
    setSelectedCategory(key);
    if (key === "All") {
      searchParams.delete("category");
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category: key }, { replace: true });
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col">
      <SEO
        title="Events"
        description="Explore upcoming events, flagship series, workshops, and competitions hosted by CTUG Association."
      />

      {/* Hero Header */}
      <section className="relative overflow-hidden border-b border-[#5C49C6]/25 bg-nexus-gradient pt-16 pb-14 text-center sm:pt-24 sm:pb-16">
        <CosmicGrid />
        <AmbientGlow color="purple" className="-top-20 left-1/4 h-72 w-72 opacity-30" />
        <AmbientGlow color="cyan" className="bottom-0 right-1/4 h-64 w-64 opacity-20" />

        <div className="container-page relative z-10 flex flex-col items-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#5C49C6]/45 bg-[#1A1A64]/75 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#22D3EE]">
            <Sparkles className="h-3.5 w-3.5" /> Event Discovery
          </span>
          <h1 className="font-display text-4xl font-bold tracking-tight text-[#F8FAFC] sm:text-6xl">
            CTUG <span className="text-[#22D3EE]">Events</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#A1A1B5] sm:text-lg">
            Explore workshops, hackathons, flagship series, and technical competitions across CTUG.
          </p>

          {/* Search Bar */}
          <div className="mt-8 w-full max-w-xl">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#22D3EE]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events by title, venue, or topic..."
                aria-label="Search events"
                className="input pl-11 pr-10"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#A1A1B5] hover:text-[#F8FAFC]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Chips */}
          {filterTabs.length > 1 && (
            <div className="mt-6 flex flex-wrap justify-center gap-2.5" role="tablist" aria-label="Event categories">
              {filterTabs.map((tab) => {
                const isActive = selectedCategory.toLowerCase() === tab.key.toLowerCase();
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => selectCategory(tab.key)}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all ${
                      isActive
                        ? "border-[#22D3EE] bg-[#453AA4] text-[#F8FAFC] shadow-[0_0_18px_rgba(34,211,238,0.28)]"
                        : "border-[#5C49C6]/35 bg-[#0B0930]/60 text-[#A1A1B5] hover:border-[#22D3EE]/50 hover:text-[#F8FAFC]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <ParentEventNav />

      {/* Events Directory */}
      <section id="ctug-events" className="container-page relative z-10 flex-1 py-14 lg:py-20">
        {loading ? (
          <CardGridSkeleton count={6} />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : Object.keys(groupedEvents).length === 0 ? (
          <EmptyState
            icon={CalendarX2}
            title="No matching events"
            message={
              search || selectedCategory !== "All"
                ? "Try clearing your search or selecting a different category."
                : "There are currently no events available."
            }
          />
        ) : (
          <div className="flex flex-col gap-16">
            {Object.entries(groupedEvents).map(([category, list]) => (
              <div key={category} className="flex flex-col">
                <div className="mb-7 flex items-center justify-between border-b border-[#5C49C6]/25 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#22D3EE] shadow-[0_0_10px_#22D3EE]" />
                    <h2 className="font-display text-2xl font-bold capitalize text-[#F8FAFC] sm:text-3xl">
                      {category}
                    </h2>
                  </div>
                  <span className="rounded-full border border-[#5C49C6]/40 bg-[#1A1A64]/65 px-3.5 py-1 text-xs font-semibold text-[#22D3EE]">
                    {list.length} {list.length === 1 ? "Event" : "Events"}
                  </span>
                </div>

                <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((event, index) => (
                    <EventCard key={event.id} event={event} index={index} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
