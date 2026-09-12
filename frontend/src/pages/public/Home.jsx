import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Rocket, Users2, Trophy, ArrowRight, Lightbulb, HandshakeIcon, Target, CalendarDays, Layers, Award, Users } from "lucide-react";
import Hero from "../../components/public/Hero";
import SectionTitle from "../../components/public/SectionTitle";
import StatCounter from "../../components/public/StatCounter";
import EventCard from "../../components/public/EventCard";
import Button from "../../components/public/Button";
import Loader from "../../components/public/Loader";
import SEO from "../../components/public/SEO";
import { publicApi } from "../../services/api";

const pillars = [
  { icon: Lightbulb, title: "Innovation", desc: "We encourage original thinking and hands-on building over rote learning." },
  { icon: HandshakeIcon, title: "Collaboration", desc: "Cross-year, cross-department teams working together on shared goals." },
  { icon: Target, title: "Excellence", desc: "High standards in execution, from workshop content to competition results." },
];

const stats = [
  { icon: CalendarDays, value: "25+", label: "Events" },
  { icon: Layers, value: "10+", label: "Activities" },
  { icon: Award, value: "15+", label: "Achievements" },
  { icon: Users, value: "100+", label: "Members" },
];

export default function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [homeContent, setHomeContent] = useState(null);

  useEffect(() => {
    publicApi
      .getEvents()
      .then((res) => setEvents(res.data.events.slice(0, 3)))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));

    // Falls back to Hero's own hardcoded defaults if the Pages CMS isn't
    // deployed yet, or this section hasn't been edited.
    publicApi
      .getPages()
      .then((res) => setHomeContent(res.data.pages?.home || null))
      .catch(() => setHomeContent(null));
  }, []);

  return (
    <>
      <SEO
        title="Home"
        description="CTUG Association is the official technical association of CTUG Institute of Technology, empowering students through technology, innovation and leadership."
      />
      <Hero
        title={homeContent?.title}
        description={homeContent?.description}
        buttonText={homeContent?.buttonText}
        buttonUrl={homeContent?.buttonUrl}
      />

      {/* Statistics — dashboard-style cards, directly below the hero */}
      <section className="container-page -mt-10 relative z-10 pb-4">
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {stats.map((s, i) => (
            <StatCounter key={s.label} icon={s.icon} value={s.value} label={s.label} index={i} />
          ))}
        </div>
      </section>

      {/* Highlights strip */}
      <section className="border-b border-white/8 mt-14">
        <div className="container-page grid grid-cols-1 gap-6 py-14 sm:grid-cols-3">
          {[
            { icon: Rocket, title: "Hands-on Learning", desc: "Workshops and hackathons that build real, demonstrable skills." },
            { icon: Users2, title: "100+ Active Members", desc: "A growing community of student engineers and builders." },
            { icon: Trophy, title: "State & National Wins", desc: "Recognized results at inter-college competitions." },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="flex items-start gap-4"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-electric-500/15 text-electric-300 ring-1 ring-electric-500/20">
                <item.icon className="h-6 w-6" />
              </span>
              <div>
                <h3 className="font-semibold text-slate-50">{item.title}</h3>
                <p className="text-sm text-slate-400">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* About preview */}
      <section className="container-page py-20">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <motion.div initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
            <span className="badge bg-gold-400/15 text-gold-300 uppercase tracking-wide text-[11px] mb-3">Who we are</span>
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-50 mb-4">
              A student-run association driving technical culture on campus
            </h2>
            <p className="text-slate-400 mb-6 leading-relaxed">
              CTUG Association brings together students who want to go beyond the syllabus — through workshops,
              hackathons, coding contests, and direct engagement with industry professionals. We exist to help
              members build real skills, real projects, and real confidence.
            </p>
            <Button to="/about" variant="outline">
              Learn more about us <ArrowRight className="h-4 w-4" />
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-3 gap-4 rounded-2xl border border-white/8 bg-white/[0.02] p-8"
          >
            {pillars.map((p) => (
              <div key={p.title} className="flex flex-col items-center gap-2 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink-700 text-electric-300 border border-white/8">
                  <p.icon className="h-6 w-6" />
                </span>
                <span className="text-xs font-semibold text-slate-300">{p.title}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Upcoming events */}
      <section className="container-page py-20">
        <SectionTitle eyebrow="What's on" title="Upcoming Events" subtitle="Workshops, contests and seminars happening soon." />
        <div className="mt-12">
          {loading ? (
            <Loader label="Loading events..." />
          ) : events.length === 0 ? (
            <p className="text-center text-slate-400">No events published yet. Check back soon.</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((e, i) => (
                <EventCard key={e.id} event={e} index={i} />
              ))}
            </div>
          )}
        </div>
        <div className="mt-10 flex justify-center">
          <Button to="/events" variant="outline">
            View all events <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page pb-24">
        <div className="relative overflow-hidden rounded-3xl border border-white/8 bg-gradient-to-br from-ink-800 to-ink-950 px-8 py-16 text-center sm:px-16">
          <div className="pointer-events-none absolute inset-0 bg-grid-overlay bg-[size:32px_32px] opacity-30" />
          <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-electric-500/20 blur-[100px]" />
          <div className="relative">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-50 mb-4">Ready to build something great?</h2>
            <p className="mx-auto max-w-xl text-slate-400 mb-8">
              Join CTUG Association and get access to workshops, hackathons, mentorship and a community of builders.
            </p>
            <Button to="/contact" variant="primary">
              Join Us <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
