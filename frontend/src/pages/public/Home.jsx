import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  CalendarDays,
  Code2,
  Compass,
  Cpu,
  Handshake,
  Image as ImageIcon,
  Layers,
  Lightbulb,
  Megaphone,
  Sparkles,
  Target,
  Trophy,
  Users,
  X,
} from "lucide-react";
import Hero from "../../components/public/Hero";
import SectionTitle from "../../components/public/SectionTitle";
import StatCounter from "../../components/public/StatCounter";
import EventCard from "../../components/public/EventCard";
import ActivityCard from "../../components/public/ActivityCard";
import AchievementCard from "../../components/public/AchievementCard";
import TeamCard from "../../components/public/TeamCard";
import GalleryCard from "../../components/public/GalleryCard";
import Button from "../../components/public/Button";
import Modal from "../../components/public/Modal";
import SEO from "../../components/public/SEO";
import ErrorState from "../../components/public/ErrorState";
import { CardGridSkeleton } from "../../components/public/Skeletons";
import { AmbientGlow, CosmicGrid, HudCorner, TechDivider } from "../../components/public/CosmicBackdrop";
import { publicApi, resolveImageUrl } from "../../services/api";

const PILLARS = [
  {
    icon: Lightbulb,
    title: "Innovation",
    desc: "Original engineering prototypes, modern frameworks, and creative problem-solving beyond classroom theory.",
    accent: "text-[#22D3EE] border-[#22D3EE]/35 bg-[#22D3EE]/10",
  },
  {
    icon: Handshake,
    title: "Collaboration",
    desc: "Cross-year and cross-disciplinary student teams building together with mentors and peers.",
    accent: "text-[#5C49C6] border-[#5C49C6]/45 bg-[#5C49C6]/15",
  },
  {
    icon: Target,
    title: "Technical Excellence",
    desc: "Disciplined execution across hackathons, workshops, seminars, and inter-collegiate showcases.",
    accent: "text-[#F43F75] border-[#F43F75]/40 bg-[#F43F75]/15",
  },
];

export default function Home() {
  const [events, setEvents] = useState([]);
  const [parentEvents, setParentEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activities, setActivities] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [officeBearers, setOfficeBearers] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [homePage, setHomePage] = useState(null);

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [selectedEventCat, setSelectedEventCat] = useState("All");
  const [selectedGalleryItem, setSelectedGalleryItem] = useState(null);

  const loadData = () => {
    setLoading(true);
    setApiError(null);

    return Promise.allSettled([
      publicApi.getEvents(),
      publicApi.getParentEvents(),
      publicApi.getEventCategories(),
      publicApi.getActivities(),
      publicApi.getAchievements(),
      publicApi.getFaculty(),
      publicApi.getOfficeBearers(),
      publicApi.getGallery(),
      publicApi.getPages(),
    ])
      .then((results) => {
        if (results.every((r) => r.status === "rejected")) {
          setApiError("Unable to load live data from the server right now. Please try again.");
          return;
        }
        const val = (i) => (results[i].status === "fulfilled" ? results[i].value?.data?.data || [] : []);
        setEvents(val(0));
        setParentEvents(val(1));
        setCategories(val(2));
        setActivities(val(3));
        setAchievements(val(4));
        setFaculty(val(5));
        setOfficeBearers(val(6));
        setGallery(val(7));
        const pages = val(8);
        setHomePage(pages.find((p) => p.slug === "home") || null);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  // Merge parent events and standalone events for discovery while preserving parent-child links
  const discoverableEvents = useMemo(() => {
    const standalone = events.filter((e) => !e.parent_event_id);
    const mappedParents = parentEvents.map((p) => ({
      ...p,
      event_image: p.image,
      is_parent_event: true,
      category: "Flagship Series",
      status: "upcoming",
    }));
    const combined = [...mappedParents, ...standalone];
    return combined.length > 0 ? combined : events;
  }, [events, parentEvents]);

  // Nearest future event for Hero countdown
  const nextUpcomingEvent = useMemo(() => {
    const now = Date.now();
    return [...events]
      .filter((e) => {
        const startIso = e.event_start_at || e.date;
        return startIso && new Date(startIso).getTime() > now;
      })
      .sort((a, b) => new Date(a.event_start_at || a.date).getTime() - new Date(b.event_start_at || b.date).getTime())[0] || null;
  }, [events]);

  // Interactive category filter chips for Upcoming Events section
  const eventFilterLabels = useMemo(() => {
    const names = new Set(["All"]);
    categories.forEach((c) => c.name && names.add(c.name));
    discoverableEvents.forEach((e) => {
      const cat = e.event_category?.name || e.category;
      if (cat) names.add(cat);
    });
    return Array.from(names);
  }, [categories, discoverableEvents]);

  const filteredEvents = useMemo(() => {
    const list =
      selectedEventCat === "All"
        ? discoverableEvents
        : discoverableEvents.filter((e) => {
            const name = e.event_category?.name || e.category || "";
            return name.toLowerCase() === selectedEventCat.toLowerCase();
          });
    return list.slice(0, 6);
  }, [discoverableEvents, selectedEventCat]);

  // Event count per category from real data
  const categoryStats = useMemo(() => {
    const counts = new Map();
    events.forEach((e) => {
      const catId = e.category_id || e.event_category?.id;
      const catName = (e.event_category?.name || e.category || "").toLowerCase();
      if (catId) counts.set(catId, (counts.get(catId) || 0) + 1);
      if (catName) counts.set(catName, (counts.get(catName) || 0) + 1);
    });
    return categories.map((cat) => ({
      ...cat,
      eventCount: counts.get(cat.id) ?? counts.get((cat.name || "").toLowerCase()) ?? 0,
    }));
  }, [categories, events]);

  // Real community & leadership preview
  const featuredTeam = useMemo(() => {
    return [...officeBearers, ...faculty].slice(0, 4);
  }, [officeBearers, faculty]);

  // Real latest updates derived from activities and upcoming/recent events
  const latestUpdates = useMemo(() => {
    const fromActivities = activities.map((a) => ({
      id: `act-${a.id}`,
      title: a.title,
      date: a.date || a.created_at,
      image: a.image,
      description: a.description,
      badge: a.category || "Activity",
      to: "/activities",
    }));
    const fromEvents = events.map((e) => ({
      id: `evt-${e.id}`,
      title: e.title,
      date: e.date || e.created_at,
      image: e.event_image,
      description: e.short_description || e.full_description || "Explore event schedule, details, and registration.",
      badge: e.event_category?.name || e.category || "Event",
      to: `/event/${e.slug}`,
    }));
    return [...fromActivities, ...fromEvents]
      .sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime())
      .slice(0, 3);
  }, [activities, events]);

  const stats = [
    { icon: CalendarDays, value: events.length + parentEvents.length, label: "Total Events" },
    { icon: Layers, value: activities.length, label: "Activities" },
    { icon: Award, value: achievements.length, label: "Achievements" },
    { icon: Users, value: faculty.length + officeBearers.length, label: "Active Members" },
  ];

  return (
    <>
      <SEO
        title="Home"
        description="CTUG Association — Where Code Meets Creativity. Explore technology events, workshops, hackathons, and student innovation at CTUG Institute of Technology."
      />

      {/* Section 2: Cinematic Hero */}
      <Hero
        title={homePage?.heading}
        description={homePage?.description}
        buttonText={homePage?.cta_text}
        buttonUrl={homePage?.cta_url}
        nextEvent={nextUpcomingEvent ? { ...nextUpcomingEvent, date: nextUpcomingEvent.event_start_at || nextUpcomingEvent.date } : null}
      />

      {/* Section 3: Live Platform Statistics */}
      <section className="container-page relative z-20 -mt-10 pb-8">
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {stats.map((s, i) => (
            <StatCounter key={s.label} icon={s.icon} value={s.value} label={s.label} index={i} />
          ))}
        </div>
      </section>

      {/* Section 4: About CTUG — BUILD. INNOVATE. INSPIRE. */}
      <section className="relative overflow-hidden py-20 lg:py-28">
        <AmbientGlow color="purple" className="top-10 left-0 h-80 w-80 -translate-x-1/3" />
        <div className="container-page relative z-10 grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5"
          >
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#5C49C6]/45 bg-[#1A1A64]/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#22D3EE]">
              <Compass className="h-3.5 w-3.5" /> About CTUG
            </span>
            <h2 className="font-display text-4xl font-bold tracking-tight text-[#F8FAFC] sm:text-5xl">
              BUILD.{" "}
              <span className="bg-gradient-to-r from-[#22D3EE] to-[#5C49C6] bg-clip-text text-transparent">
                INNOVATE.
              </span>{" "}
              INSPIRE.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[#A1A1B5] sm:text-lg">
              CTUG Association is a student-driven technology organization at CTUG Institute of Technology. We unite
              curious engineers, designers, and problem solvers through hands-on labs, hackathons, technical seminars,
              and industry collaboration.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button to="/about" variant="purple">
                Explore About CTUG
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button to="/team" variant="outline">
                Meet the Team
              </Button>
            </div>
          </motion.div>

          <div className="grid gap-5 sm:grid-cols-3 lg:col-span-7">
            {PILLARS.map((p, i) => (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="nexus-card relative flex flex-col p-6"
              >
                <span className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl border ${p.accent}`}>
                  <p.icon className="h-6 w-6" />
                </span>
                <h3 className="font-display text-xl font-bold text-[#F8FAFC]">{p.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1B5]">{p.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <div className="container-page">
        <TechDivider />
      </div>

      {/* Section 5: Upcoming Events */}
      <section id="ctug-events" className="relative py-20 lg:py-24">
        <div className="container-page relative z-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionTitle
              align="left"
              eyebrow="Upcoming & Featured"
              title="Events & Flagship Series"
              subtitle="Discover hands-on workshops, coding competitions, and technical events across CTUG."
            />
            <Button to="/events" variant="outline" className="w-fit shrink-0">
              View All Events <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Interactive category filter pills */}
          {eventFilterLabels.length > 1 && (
            <div className="mt-8 flex flex-wrap gap-2.5" role="tablist" aria-label="Filter upcoming events by category">
              {eventFilterLabels.map((cat) => {
                const active = selectedEventCat === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedEventCat(cat)}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all ${
                      active
                        ? "border-[#22D3EE] bg-[#453AA4] text-[#F8FAFC] shadow-[0_0_18px_rgba(34,211,238,0.28)]"
                        : "border-[#5C49C6]/35 bg-[#1A1A64]/45 text-[#A1A1B5] hover:border-[#22D3EE]/50 hover:text-[#F8FAFC]"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-10">
            {loading ? (
              <CardGridSkeleton count={3} />
            ) : apiError ? (
              <ErrorState message={apiError} onRetry={loadData} />
            ) : filteredEvents.length === 0 ? (
              <div className="nexus-card p-12 text-center">
                <CalendarDays className="mx-auto mb-4 h-10 w-10 text-[#22D3EE]/60" />
                <h3 className="font-display text-xl font-bold text-[#F8FAFC]">No events in this filter yet</h3>
                <p className="mt-2 text-sm text-[#A1A1B5]">
                  Switch categories or check the full events directory for upcoming schedules.
                </p>
              </div>
            ) : (
              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {filteredEvents.map((event, idx) => (
                  <EventCard key={event.id} event={event} index={idx} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 6: Event Categories */}
      <section className="relative border-y border-[#5C49C6]/25 bg-[#1A1A64]/25 py-20 lg:py-24">
        <CosmicGrid className="opacity-25" />
        <div className="container-page relative z-10">
          <SectionTitle
            eyebrow="Tracks & Disciplines"
            title="Event Categories"
            subtitle="Browse CTUG technical tracks and jump straight to the events that match your interests."
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categoryStats.length > 0 ? (
              categoryStats.map((cat, idx) => (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: idx * 0.06 }}
                >
                  <Link
                    to={`/events?category=${encodeURIComponent(cat.slug || cat.name)}`}
                    className="nexus-card group flex h-full flex-col justify-between p-7"
                  >
                    <div>
                      <div className="mb-5 flex items-center justify-between">
                        <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#5C49C6]/45 bg-[#2C2A89]/60 text-[#22D3EE] transition-transform duration-300 group-hover:scale-105">
                          <Code2 className="h-5 w-5" />
                        </span>
                        <span className="rounded-full border border-[#5C49C6]/40 bg-[#0B0930]/75 px-3 py-1 text-xs font-semibold text-[#22D3EE]">
                          {cat.eventCount} {cat.eventCount === 1 ? "Event" : "Events"}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-bold capitalize text-[#F8FAFC] transition-colors group-hover:text-[#22D3EE]">
                        {cat.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#A1A1B5]">
                        {cat.description || `Explore ${cat.name} sessions, challenges, and hands-on tracks organized by CTUG.`}
                      </p>
                    </div>
                    <span className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                      Explore Category <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                </motion.div>
              ))
            ) : (
              <div className="nexus-card sm:col-span-2 lg:col-span-3 p-10 text-center">
                <Layers className="mx-auto mb-3 h-9 w-9 text-[#22D3EE]/60" />
                <p className="text-sm text-[#A1A1B5]">
                  Event categories published by the CTUG team will appear here automatically.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 7: Community & Team Showcase */}
      <section className="relative py-20 lg:py-24">
        <div className="container-page relative z-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionTitle
              align="left"
              eyebrow="People Behind CTUG"
              title="Community & Leadership"
              subtitle="Faculty coordinators, office bearers, and student builders shaping our technical culture."
            />
            <Button to="/team" variant="outline" className="w-fit shrink-0">
              Full Directory <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-12">
            {featuredTeam.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {featuredTeam.map((member, idx) => (
                  <TeamCard key={member.id} member={member} index={idx} />
                ))}
              </div>
            ) : (
              <div className="nexus-card flex flex-col items-center justify-between gap-6 p-8 sm:flex-row sm:p-10">
                <div className="flex items-center gap-4">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#5C49C6]/45 bg-[#2C2A89]/50 text-[#22D3EE]">
                    <Users className="h-6 w-6" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#F8FAFC]">
                      Core Team, Faculty & Student Community
                    </h3>
                    <p className="mt-1 text-sm text-[#A1A1B5]">
                      Meet the faculty advisors and student office bearers leading CTUG initiatives.
                    </p>
                  </div>
                </div>
                <Button to="/team" variant="purple" className="shrink-0">
                  View Team Directory <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 8: Achievements */}
      <section className="relative border-t border-[#5C49C6]/25 py-20 lg:py-24">
        <AmbientGlow color="cyan" className="right-0 top-10 h-72 w-72 opacity-15" />
        <div className="container-page relative z-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionTitle
              align="left"
              eyebrow="Recognition & Impact"
              title="Student Achievements"
              subtitle="Awards, hackathon victories, and engineering milestones earned by CTUG members."
            />
            <Button to="/achievements" variant="outline" className="w-fit shrink-0">
              View All Achievements <ArrowRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-12 space-y-6">
            {achievements.length > 0 ? (
              achievements.slice(0, 3).map((item, idx) => (
                <AchievementCard key={item.id} achievement={item} index={idx} featured={Boolean(item.featured)} />
              ))
            ) : (
              <div className="nexus-card flex flex-col items-center justify-between gap-6 p-8 sm:flex-row sm:p-10">
                <div className="flex items-center gap-4">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#F43F75]/40 bg-[#F43F75]/15 text-[#F43F75]">
                    <Trophy className="h-6 w-6" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#F8FAFC]">Milestones & Competition Honors</h3>
                    <p className="mt-1 text-sm text-[#A1A1B5]">
                      Student awards and competition recognitions will be showcased here as they are published.
                    </p>
                  </div>
                </div>
                <Button to="/achievements" variant="outline" className="shrink-0">
                  Achievements Archive <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 9: Activities & Gallery */}
      <section className="relative border-t border-[#5C49C6]/25 bg-[#1A1A64]/20 py-20 lg:py-24">
        <div className="container-page relative z-10 space-y-20">
          <div>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <SectionTitle
                align="left"
                eyebrow="Workshops & Programs"
                title="Technical Activities"
                subtitle="Hands-on coding sessions, seminars, industrial visits, and peer learning programs."
              />
              <Button to="/activities" variant="outline" className="w-fit shrink-0">
                All Activities <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="mt-10">
              {activities.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {activities.slice(0, 3).map((act, idx) => (
                    <ActivityCard key={act.id} activity={act} index={idx} />
                  ))}
                </div>
              ) : (
                <div className="nexus-card flex flex-col items-center justify-between gap-6 p-8 sm:flex-row sm:p-10">
                  <div className="flex items-center gap-4">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#22D3EE]/40 bg-[#22D3EE]/10 text-[#22D3EE]">
                      <Cpu className="h-6 w-6" />
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#F8FAFC]">Workshops & Technical Labs</h3>
                      <p className="mt-1 text-sm text-[#A1A1B5]">
                        Explore our recurring workshops, coding labs, and skill development initiatives.
                      </p>
                    </div>
                  </div>
                  <Button to="/activities" variant="outline" className="shrink-0">
                    Explore Activities <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <SectionTitle
                align="left"
                eyebrow="Visual Moments"
                title="Community Gallery"
                subtitle="Snapshots from workshops, hackathons, and student collaborations."
              />
              <Button to="/gallery" variant="outline" className="w-fit shrink-0">
                Open Gallery <ArrowRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="mt-10">
              {gallery.length > 0 ? (
                <div className="columns-1 gap-5 sm:columns-2 lg:columns-4">
                  {gallery.slice(0, 8).map((item, idx) => (
                    <GalleryCard key={item.id} item={item} index={idx} onClick={setSelectedGalleryItem} />
                  ))}
                </div>
              ) : (
                <div className="nexus-card flex flex-col items-center justify-between gap-6 p-8 sm:flex-row sm:p-10">
                  <div className="flex items-center gap-4">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#5C49C6]/45 bg-[#2C2A89]/45 text-[#22D3EE]">
                      <ImageIcon className="h-6 w-6" />
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#F8FAFC]">Event Photo Archive</h3>
                      <p className="mt-1 text-sm text-[#A1A1B5]">
                        Photos from upcoming workshops and community events will appear in the interactive gallery.
                      </p>
                    </div>
                  </div>
                  <Button to="/gallery" variant="outline" className="shrink-0">
                    Visit Gallery <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section 10: Latest Updates */}
      <section className="relative border-t border-[#5C49C6]/25 py-20 lg:py-24">
        <div className="container-page relative z-10">
          <SectionTitle
            eyebrow="Announcements & Feed"
            title="Latest Updates"
            subtitle="Recent announcements, scheduled sessions, and activity highlights from CTUG."
          />

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {latestUpdates.length > 0 ? (
              latestUpdates.map((item, idx) => (
                <motion.article
                  key={item.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: idx * 0.07 }}
                  className="nexus-card group flex flex-col overflow-hidden"
                >
                  {item.image && (
                    <div className="h-44 w-full overflow-hidden bg-[#1A1A64]">
                      <img
                        src={resolveImageUrl(item.image)}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <div className="mb-3 flex items-center justify-between gap-2 text-xs">
                      <span className="rounded-full border border-[#5C49C6]/45 bg-[#1A1A64]/70 px-3 py-1 font-semibold text-[#22D3EE]">
                        {item.badge}
                      </span>
                      {item.date && (
                        <span className="text-[#A1A1B5]">
                          {new Date(item.date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#F8FAFC] group-hover:text-[#22D3EE] transition-colors">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#A1A1B5]">
                      {item.description}
                    </p>
                    <Link
                      to={item.to}
                      className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold uppercase tracking-wider text-[#22D3EE] hover:text-[#F43F75] transition-colors"
                    >
                      Read More <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </motion.article>
              ))
            ) : (
              <div className="nexus-card md:col-span-3 flex flex-col items-center gap-4 p-10 text-center">
                <Megaphone className="h-8 w-8 text-[#22D3EE]" />
                <p className="text-sm text-[#A1A1B5]">
                  New announcements and event updates will appear here as they are published.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="container-page pb-24">
        <div className="nexus-card relative overflow-hidden px-6 py-16 text-center sm:px-14 sm:py-20">
          <CosmicGrid className="opacity-35" />
          <HudCorner className="top-0 right-0 text-[#22D3EE]" />
          <HudCorner className="bottom-0 left-0 rotate-180 text-[#5C49C6]" />
          <AmbientGlow color="pink" className="-bottom-24 left-1/4 h-72 w-72 opacity-20" />
          <AmbientGlow color="cyan" className="-top-24 right-1/4 h-72 w-72 opacity-20" />

          <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#22D3EE]/35 bg-[#1A1A64]/80 px-4 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#22D3EE]">
              <Sparkles className="h-3.5 w-3.5" /> Join the Network
            </span>
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-5xl">
              Ready to build something extraordinary?
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#A1A1B5] sm:text-lg">
              Connect with CTUG Association to participate in workshops, hackathons, and student-led engineering projects.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button to="/events" variant="pink">
                Explore Events <ArrowRight className="h-4 w-4" />
              </Button>
              <Button to="/contact" variant="outline">
                Get in Touch
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Preview Modal */}
      <Modal
        open={Boolean(selectedGalleryItem)}
        onClose={() => setSelectedGalleryItem(null)}
        ariaLabel={selectedGalleryItem?.title || "Gallery preview"}
        className="max-w-4xl"
      >
        {selectedGalleryItem && (
          <div className="p-6 sm:p-8 text-center">
            <img
              src={resolveImageUrl(selectedGalleryItem.image_url)}
              alt={selectedGalleryItem.title || "Gallery item"}
              className="mx-auto max-h-[70vh] w-auto rounded-2xl border border-[#5C49C6]/40 object-contain"
            />
            <div className="mt-5">
              {selectedGalleryItem.category && (
                <span className="mb-2 inline-block rounded-full border border-[#5C49C6]/45 bg-[#1A1A64]/75 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
                  {selectedGalleryItem.category}
                </span>
              )}
              <h3 className="font-display text-xl font-bold text-[#F8FAFC] sm:text-2xl">
                {selectedGalleryItem.title}
              </h3>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
