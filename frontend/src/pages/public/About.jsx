import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Lightbulb, HandshakeIcon, Target, Eye, Compass, CheckCircle2, Sparkles, Users, Code2, Trophy, Award } from "lucide-react";
import SectionTitle from "../../components/public/SectionTitle";
import StatCounter from "../../components/public/StatCounter";
import SEO from "../../components/public/SEO";
import { publicApi } from "../../services/api";

const cards = [
  { icon: Lightbulb, title: "Innovation", desc: "We push students to experiment, prototype, and build original solutions rather than just consume theory." },
  { icon: HandshakeIcon, title: "Collaboration", desc: "Every event is designed around teamwork — across years, departments and skill levels." },
  { icon: Target, title: "Excellence", desc: "From event execution to competition performance, we hold ourselves to a high standard." },
];

const objectives = [
  "Provide hands-on technical training beyond the classroom syllabus.",
  "Create a pipeline of workshops, hackathons and contests throughout the year.",
  "Connect students with industry professionals and real-world practice.",
  "Recognize and support student-led technical projects and research.",
];

const roadmap = [
  { icon: Sparkles, title: "Orientation", desc: "Welcoming new members and introducing the association's activities." },
  { icon: Users, title: "Workshops", desc: "Hands-on sessions building core technical skills." },
  { icon: Code2, title: "Hackathons & Contests", desc: "Applying skills under real time pressure and competition." },
  { icon: Trophy, title: "Competitions", desc: "Representing the association at inter-college events." },
  { icon: Award, title: "Recognition", desc: "Celebrating achievements and closing out the year." },
];

const DEFAULT_TITLE = "Who We Are";
const DEFAULT_DESCRIPTION =
  "CTUG Association is the official student-run technical association of the Department of Computer Science " +
  "at CTUG Institute of Technology, dedicated to building a strong culture of hands-on learning and " +
  "technical leadership.";

export default function About() {
  const [content, setContent] = useState(null);

  useEffect(() => {
    publicApi
      .getPages()
      .then((res) => setContent(res.data.pages?.about || null))
      .catch(() => setContent(null));
  }, []);

  return (
    <>
      <SEO title="About" description="Learn about CTUG Association's mission, vision, and the values that drive our work at CTUG Institute of Technology." />

      <section className="relative overflow-hidden bg-ink-950 py-20 text-center border-b border-white/8">
        <div className="pointer-events-none absolute inset-0 bg-grid-overlay bg-[size:36px_36px] opacity-30" />
        <div className="container-page relative">
          <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="badge bg-white/5 border border-white/10 text-gold-300 uppercase tracking-wide text-[11px] mb-4">
            About Us
          </motion.span>
          <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-4xl sm:text-5xl font-bold text-slate-50">
            {content?.title || DEFAULT_TITLE}
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mx-auto mt-5 max-w-2xl text-slate-400">
            {content?.description || DEFAULT_DESCRIPTION}
          </motion.p>
        </div>
      </section>

      {/* Vision / Mission — asymmetric layout */}
      <section className="container-page py-20">
        <div className="grid gap-6 lg:grid-cols-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="card lg:col-span-3 p-8 lg:p-10 hover:border-electric-500/30"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-royal-500/15 text-royal-300 mb-4">
              <Eye className="h-6 w-6" />
            </span>
            <h3 className="text-xl font-semibold text-slate-50 mb-3">Our Vision</h3>
            <p className="text-slate-400 leading-relaxed">
              To be the launchpad where every student discovers their potential as an engineer, innovator, and
              leader — equipped to solve real problems with technology.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="card lg:col-span-2 p-8 hover:border-electric-500/30"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold-400/15 text-gold-300 mb-4">
              <Compass className="h-6 w-6" />
            </span>
            <h3 className="text-xl font-semibold text-slate-50 mb-3">Our Mission</h3>
            <p className="text-slate-400 leading-relaxed text-sm">
              To organize high-quality workshops, competitions, and industry interactions that build practical
              skills and connect students with real-world opportunities.
            </p>
          </motion.div>
        </div>

        {/* Objectives */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15 }}
          className="card mt-6 p-8 lg:p-10"
        >
          <h3 className="text-xl font-semibold text-slate-50 mb-6">Our Objectives</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {objectives.map((o) => (
              <div key={o} className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 mt-0.5 shrink-0 text-mint-400" />
                <p className="text-sm text-slate-400 leading-relaxed">{o}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Core values */}
      <section className="border-y border-white/8 bg-white/[0.02] py-20">
        <div className="container-page">
          <SectionTitle eyebrow="What drives us" title="Our Core Values" subtitle="The principles behind every event we run and every decision we make." />
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {cards.map((c, i) => (
              <motion.div key={c.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="card p-8 text-center hover:border-electric-500/30">
                <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-electric-500/15 text-electric-300 ring-1 ring-electric-500/20">
                  <c.icon className="h-7 w-7" />
                </span>
                <h3 className="text-lg font-semibold text-slate-50 mb-2">{c.title}</h3>
                <p className="text-sm text-slate-400">{c.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Roadmap / activity cycle */}
      <section className="container-page py-20">
        <SectionTitle eyebrow="How we operate" title="Our Yearly Roadmap" subtitle="The rhythm of activities that shapes each academic year." />
        <div className="relative mt-14">
          <div className="absolute left-5 top-0 bottom-0 w-px bg-white/8 lg:left-1/2 lg:hidden" />
          <div className="hidden lg:block absolute left-0 right-0 top-6 h-px bg-white/8" />
          <div className="grid gap-8 lg:grid-cols-5">
            {roadmap.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative flex gap-4 lg:flex-col lg:gap-3 lg:text-center"
              >
                <span className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink-800 border-2 border-electric-500 text-electric-300 lg:mx-auto">
                  <step.icon className="h-5 w-5" />
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-slate-50">{step.title}</h4>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page pb-24">
        <div className="grid grid-cols-2 gap-4 sm:gap-6 sm:grid-cols-4">
          <StatCounter value="100+" label="Members" />
          <StatCounter value="25+" label="Events" />
          <StatCounter value="10+" label="Workshops" />
          <StatCounter value="15+" label="Achievements" />
        </div>
      </section>
    </>
  );
}
