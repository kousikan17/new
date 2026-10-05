import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import AdminSidebar from "./AdminSidebar";
import AdminNavbar from "./AdminNavbar";
import NoIndex from "./NoIndex";

const TITLES = {
  "": "Dashboard",
  events: "Manage Events",
  activities: "Manage Activities",
  team: "Manage Team",
  achievements: "Manage Achievements",
  gallery: "Manage Gallery",
  registrations: "Registrations",
  messages: "Contact Messages",
  settings: "Settings",
};

export default function AdminLayout({ basePath }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const segment = location.pathname.replace(basePath, "").replace(/^\//, "").split("/")[0] || "";
  const title = TITLES[segment] || "Admin";

  return (
    <div className="admin-shell flex min-h-screen bg-ink-900">
      <NoIndex />
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="sticky top-0 h-screen">
          <AdminSidebar basePath={basePath} />
        </div>
      </aside>

      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-40 bg-ink-950/70 lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "tween", duration: 0.25 }}
              className="admin-mobile-drawer fixed inset-y-0 left-0 z-50 w-72 lg:hidden"
            >
              <AdminSidebar basePath={basePath} onNavigate={() => setSidebarOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 min-w-0">
        <AdminNavbar onMenuClick={() => setSidebarOpen(true)} title={title} />
        <main className="admin-main p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
