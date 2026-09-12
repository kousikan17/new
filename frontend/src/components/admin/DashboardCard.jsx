import { motion } from "framer-motion";

export default function DashboardCard({ icon: Icon, label, value, accent = "royal" }) {
  const accents = {
    royal: "bg-royal-500/15 text-royal-400",
    gold: "bg-gold-400/15 text-gold-600",
    emerald: "bg-emerald-400/15 text-emerald-300",
    red: "bg-red-400/15 text-red-300",
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="card flex items-center gap-4 p-5">
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${accents[accent] || accents.royal}`}>
        <Icon className="h-6 w-6" />
      </span>
      <div>
        <p className="text-2xl font-bold text-navy-900">{value}</p>
        <p className="text-sm text-navy-500">{label}</p>
      </div>
    </motion.div>
  );
}
