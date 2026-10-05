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
import { WebBackground, SpiderGlow, WebCorner } from "../../components/public/SpiderWebs";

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
      .then((res) => setEvents(res.data.data ? res.data.data.slice(0, 3) : []))
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));

    publicApi
      .getPages()
      .then((res) => {
        const pages = res.data.data || [];
        const homePage = pages.find(p => p.slug === 'home');
        setHomeContent(homePage?.content || null);
      })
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

      <section className="container-page -mt-10 relative z-10 pb-4">
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {stats.map((s, i) => (
            <StatCounter key={s.label} icon={s.icon} value={s.value} label={s.label} index={i} />
          ))}
        </div>
      </section>

      <section className="relative border-b border-spider-blue/20 mt-14 bg-spider-navy/90 backdrop-blur-md overflow-hidden">
        <WebBackground />
        <SpiderGlow color="blue" className="top-10 left-10 w-96 h-96" />
        <div className="container-page relative z-10 grid grid-cols-1 gap-12 py-20 sm:grid-cols-3">
          {[
            { icon: Rocket, title: "Hands-on Learning", desc: "Workshops and hackathons that build real, demonstrable skills." },
            { icon: Users2, title: "100+ Active Members", desc: "A growing community of student engineers and builders." },
            { icon: Trophy, title: "State & National Wins", desc: "Recognized results at inter-college competitions." },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="flex items-start gap-6"
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-spider-blue/15 text-spider-red shadow-[0_0_15px_rgba(225,6,0,0.3)] border border-spider-red/30">
                <item.icon className="h-6 w-6" />
              </span>
              <div>
                <h3 className="font-display text-xl font-bold uppercase tracking-tight text-spider-white">{item.title}</h3>
                <p className="mt-2 text-base font-body text-spider-muted leading-relaxed">{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="container-page py-32 relative">
        <div className="grid gap-16 lg:grid-cols-2 lg:items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }}>
            <span className="badge bg-spider-blue/10 border-spider-blue/30 text-spider-red uppercase tracking-widest text-[10px] mb-6 font-bold shadow-[0_0_10px_rgba(225,6,0,0.2)]">Who we are</span>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tighter text-spider-white mb-8 leading-[0.9]">
              A student-run association driving technical culture
            </h2>
            <p className="text-spider-muted font-body text-lg mb-10 leading-relaxed">
              CTUG Association brings together students who want to go beyond the syllabus — through workshops,
              hackathons, coding contests, and direct engagement with industry professionals. We exist to help
              members build real skills, real projects, and real confidence.
            </p>
            <Button to="/about" variant="outline">
              Learn more about us <ArrowRight className="h-4 w-4" />
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative grid grid-cols-1 sm:grid-cols-3 gap-6 rounded-[24px] border border-spider-blue/30 bg-spider-navy/90 backdrop-blur-md p-10 overflow-hidden shadow-[0_0_40px_rgba(0,87,184,0.15)]"
          >
            <WebCorner className="top-0 right-0 text-spider-red" />
            {pillars.map((p) => (
              <div key={p.title} className="relative z-10 flex flex-col items-center gap-4 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-spider-black text-spider-blue-bright border border-spider-blue shadow-[0_0_15px_rgba(0,168,255,0.3)]">
                  <p.icon className="h-7 w-7" />
                </span>
                <span className="font-display text-lg font-bold uppercase tracking-tight text-spider-white">{p.title}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="container-page py-32 border-t border-spider-blue/20">
        <SectionTitle eyebrow="What's on" title="Upcoming Events" subtitle="Workshops, contests and seminars happening soon." />
        <div className="mt-16">
          {loading ? (
            <Loader label="Loading events..." />
          ) : events.length === 0 ? (
            <p className="text-center text-spider-muted font-body text-lg">No events published yet. Check back soon.</p>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((e, i) => (
                <EventCard key={e.id} event={e} index={i} />
              ))}
            </div>
          )}
        </div>
        <div className="mt-16 flex justify-center">
          <Button to="/events" variant="outline">
            View all events <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </section>

      <section className="container-page pb-32">
        <div className="relative overflow-hidden rounded-[32px] border border-spider-blue/30 bg-spider-navy backdrop-blur-md px-8 py-24 text-center sm:px-16 shadow-[0_0_50px_rgba(0,87,184,0.2)]">
          <WebBackground />
          <SpiderGlow color="red" className="bottom-0 left-1/4 w-96 h-96" />
          <SpiderGlow color="blue" className="top-0 right-1/4 w-96 h-96" />
          <WebCorner className="bottom-0 left-0 text-spider-red rotate-180" />
          <WebCorner className="top-0 right-0 text-spider-blue" />
          <div className="relative z-10 flex flex-col items-center">
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold uppercase tracking-tighter text-spider-white mb-8 leading-none">
              Ready to build <br className="hidden sm:block" /> something great?
            </h2>
            <p className="max-w-xl text-spider-muted font-body text-lg mb-12 leading-relaxed">
              Join CTUG Association and get access to workshops, hackathons, mentorship and a community of builders.
            </p>
            <Button to="/contact" variant="primary">
              Join Us <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
