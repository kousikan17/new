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
      .then((res) => {
        const pages = res.data.data || [];
        const aboutPage = pages.find(p => p.slug === 'about');
        setContent(aboutPage?.content || null);
      })
      .catch(() => setContent(null));
  }, []);

  return (
    <>
      <SEO title="About" description="Learn about CTUG Association's mission, vision, and the values that drive our work at CTUG Institute of Technology." />

      <section className="relative overflow-hidden bg-spider-navy py-24 lg:py-40 text-center border-b border-spider-blue/20">
        <div className="container-page relative z-10 flex flex-col items-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-[14vw] sm:text-[12vw] lg:text-[10vw] font-bold text-spider-white uppercase leading-[0.85] tracking-tighter drop-shadow-[0_0_15px_rgba(0,168,255,0.4)]"
          >
            WHO <br />
            <span className="text-spider-blue-bright">WE ARE</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mt-12 max-w-2xl text-xl text-spider-muted font-body leading-relaxed"
          >
            {content?.description || DEFAULT_DESCRIPTION}
          </motion.p>
        </div>
      </section>

      {/* Vision / Mission */}
      <section className="container-page py-20 lg:py-32">
        <div className="grid gap-6 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-spider-navy rounded-3xl p-10 lg:p-14 border border-spider-blue/30 shadow-[0_0_30px_rgba(0,87,184,0.15)] flex flex-col justify-center"
          >
            <h3 className="font-display text-5xl uppercase tracking-tighter mb-6 text-spider-white">Our Vision</h3>
            <p className="text-xl leading-relaxed text-spider-muted font-body">
              To be the launchpad where every student discovers their potential as an engineer, innovator, and
              leader — equipped to solve real problems with technology.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="bg-spider-blue/10 rounded-3xl p-10 lg:p-14 border border-spider-blue/30 shadow-[0_0_30px_rgba(0,168,255,0.1)] flex flex-col justify-center relative overflow-hidden"
          >
            <h3 className="font-display text-5xl uppercase tracking-tighter mb-6 text-spider-white">Our Mission</h3>
            <p className="text-xl leading-relaxed text-spider-muted font-body relative z-10">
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
          className="bg-[#050505] rounded-3xl p-10 lg:p-14 border border-spider-blue/20 mt-6 shadow-[0_0_20px_rgba(0,87,184,0.1)]"
        >
          <h3 className="font-display text-4xl uppercase tracking-tighter mb-10 text-spider-white">Our Objectives</h3>
          <div className="grid gap-6 sm:grid-cols-2">
            {objectives.map((o) => (
              <div key={o} className="flex items-start gap-4 p-5 border border-spider-blue/20 rounded-2xl bg-spider-navy">
                <CheckCircle2 className="h-8 w-8 shrink-0 text-spider-red" />
                <p className="text-lg text-spider-muted leading-relaxed font-body">{o}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Core values */}
      <section className="bg-spider-navy py-24 lg:py-32 border-t border-spider-blue/20 shadow-[0_0_50px_rgba(0,168,255,0.1)_inset]">
        <div className="container-page relative z-10">
          <div className="text-center mb-16">
            <h2 className="font-display text-6xl lg:text-7xl uppercase tracking-tighter text-spider-white mb-6 drop-shadow-[0_0_10px_rgba(0,168,255,0.3)]">Our Core Values</h2>
            <p className="text-xl text-spider-muted max-w-2xl mx-auto">The principles behind every event we run and every decision we make.</p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-3">
            {cards.map((c, i) => (
              <motion.div key={c.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="bg-[#050505] border border-spider-blue/30 rounded-3xl text-center p-10 shadow-[0_0_20px_rgba(0,87,184,0.15)] hover:shadow-[0_0_30px_rgba(0,168,255,0.3)] hover:border-spider-blue-bright transition-all duration-300">
                <span className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-full bg-spider-blue/10 text-spider-blue-bright border border-spider-blue/30 shadow-[0_0_15px_rgba(0,168,255,0.3)]">
                  <c.icon className="h-10 w-10" />
                </span>
                <h3 className="font-display text-3xl uppercase tracking-tighter text-spider-white mb-4">{c.title}</h3>
                <p className="text-lg text-spider-muted">{c.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
