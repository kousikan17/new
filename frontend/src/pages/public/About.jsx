import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Lightbulb,
  Handshake,
  Target,
  Eye,
  Compass,
  CheckCircle2,
  Sparkles,
  Users,
  Code2,
  Trophy,
  Award,
  ArrowRight,
} from "lucide-react";
import SectionTitle from "../../components/public/SectionTitle";
import TeamCard from "../../components/public/TeamCard";
import Button from "../../components/public/Button";
import SEO from "../../components/public/SEO";
import { AmbientGlow, CosmicGrid, HudCorner } from "../../components/public/CosmicBackdrop";
import { publicApi } from "../../services/api";

const CORE_VALUES = [
  {
    icon: Lightbulb,
    title: "Innovation",
    desc: "We push students to experiment, prototype, and build original solutions rather than just consume theory.",
    accent: "text-[#22D3EE] border-[#22D3EE]/35 bg-[#22D3EE]/10",
  },
  {
    icon: Handshake,
    title: "Collaboration",
    desc: "Every event is designed around teamwork — across years, departments, and technical disciplines.",
    accent: "text-[#5C49C6] border-[#5C49C6]/45 bg-[#5C49C6]/15",
  },
  {
    icon: Target,
    title: "Technical Excellence",
    desc: "From workshop depth to competition readiness, we hold our programs to a high engineering standard.",
    accent: "text-[#F43F75] border-[#F43F75]/40 bg-[#F43F75]/15",
  },
];

const OBJECTIVES = [
  "Provide hands-on technical training beyond the classroom syllabus.",
  "Create a year-round pipeline of workshops, hackathons, and coding contests.",
  "Connect students with industry engineers and real-world software practices.",
  "Recognize and support student-led technical projects and research.",
];

const ROADMAP = [
  { icon: Sparkles, title: "Orientation", desc: "Welcoming new members and introducing CTUG's engineering tracks." },
  { icon: Users, title: "Workshops", desc: "Hands-on labs building practical full-stack, AI, and systems skills." },
  { icon: Code2, title: "Hackathons", desc: "Rapid prototyping sprints and problem-solving under real constraints." },
  { icon: Trophy, title: "Competitions", desc: "Representing CTUG across inter-collegiate technical arenas." },
  { icon: Award, title: "Recognition", desc: "Celebrating student builders, winners, and community impact." },
];

const DEFAULT_DESCRIPTION =
  "CTUG Association is the official student-run technical association of the Department of Computer Science at CTUG Institute of Technology, dedicated to building a thriving culture of hands-on engineering, creativity, and leadership.";

export default function About() {
  const prefersReducedMotion = useReducedMotion();
  const [pageContent, setPageContent] = useState(null);
  const [faculty, setFaculty] = useState([]);
  const [leadership, setLeadership] = useState([]);

  useEffect(() => {
    Promise.allSettled([
      publicApi.getPages(),
      publicApi.getFaculty(),
      publicApi.getOfficeBearers(),
    ]).then(([pagesRes, facRes, obRes]) => {
      if (pagesRes.status === "fulfilled") {
        const pages = pagesRes.value?.data?.data || [];
        setPageContent(pages.find((p) => p.slug === "about") || null);
      }
      if (facRes.status === "fulfilled") {
        setFaculty((facRes.value?.data?.data || []).slice(0, 4));
      }
      if (obRes.status === "fulfilled") {
        setLeadership((obRes.value?.data?.data || []).slice(0, 4));
      }
    });
  }, []);

  const leadersPreview = [...faculty, ...leadership].slice(0, 4);

  return (
    <>
      <SEO
        title="About"
        description="Learn about CTUG Association's mission, vision, core values, and leadership at CTUG Institute of Technology."
      />

      {/* Cinematic Intro */}
      <section className="relative overflow-hidden border-b border-[#5C49C6]/25 bg-nexus-gradient py-20 lg:py-28 text-center">
        <CosmicGrid />
        <AmbientGlow color="purple" className="-top-20 left-1/4 h-72 w-72 opacity-30" />
        <AmbientGlow color="cyan" className="bottom-0 right-1/4 h-64 w-64 opacity-20" />

        <div className="container-page relative z-10 flex flex-col items-center">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#5C49C6]/45 bg-[#1A1A64]/75 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#22D3EE]">
            <Compass className="h-3.5 w-3.5" /> About CTUG Association
          </span>
          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-4xl font-bold tracking-tight text-[#F8FAFC] sm:text-6xl lg:text-7xl"
          >
            {pageContent?.heading || "Who We Are"}
          </motion.h1>
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-[#A1A1B5] sm:text-lg"
          >
            {pageContent?.description || DEFAULT_DESCRIPTION}
          </motion.p>
        </div>
      </section>

      {/* Vision, Mission & Objectives */}
      <section className="container-page py-20 lg:py-24">
        <div className="grid gap-6 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="nexus-card relative overflow-hidden p-8 sm:p-10"
          >
            <HudCorner className="top-0 right-0 text-[#22D3EE]" />
            <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-[#22D3EE]/35 bg-[#22D3EE]/10 text-[#22D3EE]">
              <Eye className="h-6 w-6" />
            </span>
            <h2 className="font-display text-3xl font-bold text-[#F8FAFC] sm:text-4xl">Our Vision</h2>
            <p className="mt-4 text-base leading-relaxed text-[#A1A1B5] sm:text-lg">
              To be the launchpad where every student discovers their potential as an engineer, innovator, and leader —
              equipped to solve meaningful problems with technology.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.08 }}
            className="nexus-card relative overflow-hidden p-8 sm:p-10"
          >
            <HudCorner className="top-0 right-0 text-[#5C49C6]" />
            <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-[#F43F75]/40 bg-[#F43F75]/15 text-[#F43F75]">
              <Target className="h-6 w-6" />
            </span>
            <h2 className="font-display text-3xl font-bold text-[#F8FAFC] sm:text-4xl">Our Mission</h2>
            <p className="mt-4 text-base leading-relaxed text-[#A1A1B5] sm:text-lg">
              To organize high-impact workshops, hackathons, and industry collaborations that build practical skills and
              connect students with real-world engineering opportunities.
            </p>
          </motion.div>
        </div>

        {/* Objectives */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.12 }}
          className="nexus-card mt-6 p-8 sm:p-10"
        >
          <h3 className="font-display text-2xl font-bold text-[#F8FAFC] sm:text-3xl mb-6">Strategic Objectives</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {OBJECTIVES.map((o) => (
              <div
                key={o}
                className="flex items-start gap-3.5 rounded-2xl border border-[#5C49C6]/30 bg-[#0B0930]/60 p-5"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#22D3EE]" />
                <p className="text-sm sm:text-base leading-relaxed text-[#A1A1B5]">{o}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Core Values */}
      <section className="relative border-y border-[#5C49C6]/25 bg-[#1A1A64]/20 py-20 lg:py-24">
        <div className="container-page relative z-10">
          <SectionTitle
            eyebrow="Principles"
            title="Our Core Values"
            subtitle="The engineering and community values behind every program we run."
          />

          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {CORE_VALUES.map((c, i) => (
              <motion.div
                key={c.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="nexus-card flex flex-col items-center p-8 text-center"
              >
                <span className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border ${c.accent}`}>
                  <c.icon className="h-8 w-8" />
                </span>
                <h3 className="font-display text-2xl font-bold text-[#F8FAFC]">{c.title}</h3>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#A1A1B5]">{c.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Annual Roadmap */}
      <section className="container-page py-20 lg:py-24">
        <SectionTitle
          eyebrow="Academic Cycle"
          title="How Our Year Unfolds"
          subtitle="A continuous journey from onboarding to technical mastery and recognition."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {ROADMAP.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="nexus-card flex flex-col p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#5C49C6]/45 bg-[#2C2A89]/55 text-[#22D3EE]">
                  <step.icon className="h-5 w-5" />
                </span>
                <span className="font-display text-xs font-bold text-[#5C49C6]">0{i + 1}</span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#F8FAFC]">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A1A1B5]">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Faculty & Leadership Preview */}
      {leadersPreview.length > 0 && (
        <section className="border-t border-[#5C49C6]/25 py-20 lg:py-24">
          <div className="container-page">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <SectionTitle
                align="left"
                eyebrow="Leadership"
                title="Faculty & Office Bearers"
                subtitle="The mentors and student leaders guiding CTUG Association."
              />
              <Button to="/team" variant="outline" className="w-fit shrink-0">
                Full Team Directory <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {leadersPreview.map((m, i) => (
                <TeamCard key={m.id} member={m} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
