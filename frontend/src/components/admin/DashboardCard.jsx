import { motion } from "framer-motion";

export default function DashboardCard({ icon: Icon, label, value, accent = "royal" }) {
  const accents = {
    royal: "admin-metric-blue text-blue-300",
    gold: "admin-metric-red text-red-300",
    emerald: "admin-metric-green text-emerald-300",
    red: "admin-metric-red text-red-300",
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="admin-metric-card card flex items-center gap-4 p-5">
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${accents[accent] || accents.royal}`}>
        <Icon className="h-6 w-6" />
      </span>
      <div>
        <p className="text-2xl font-bold text-slate-50">{value}</p>
        <p className="text-sm text-slate-400">{label}</p>
      </div>
    </motion.div>
  );
}
