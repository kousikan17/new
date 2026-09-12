import { Routes, Route } from "react-router-dom";

import PublicLayout from "./layouts/PublicLayout";
import ProtectedRoute from "./layouts/ProtectedRoute";
import AdminLayout from "./components/admin/AdminLayout";

import Home from "./pages/public/Home";
import About from "./pages/public/About";
import Events from "./pages/public/Events";
import EventDetails from "./pages/public/EventDetails";
import EventRegister from "./pages/public/EventRegister";
import Activities from "./pages/public/Activities";
import Team from "./pages/public/Team";
import Achievements from "./pages/public/Achievements";
import Gallery from "./pages/public/Gallery";
import Contact from "./pages/public/Contact";
import NotFound from "./pages/public/NotFound";

import Login from "./pages/admin/Login";
import Dashboard from "./pages/admin/Dashboard";
import EventsManage from "./pages/admin/EventsManage";
import ActivitiesManage from "./pages/admin/ActivitiesManage";
import TeamManage from "./pages/admin/TeamManage";
import AchievementsManage from "./pages/admin/AchievementsManage";
import GalleryManage from "./pages/admin/GalleryManage";
import PagesManage from "./pages/admin/PagesManage";
import Registrations from "./pages/admin/Registrations";
import Messages from "./pages/admin/Messages";
import Settings from "./pages/admin/Settings";

// The admin route is never hardcoded as "/admin" and never linked from any
// public page — it is only reachable by whoever has this environment value.
const ADMIN_PATH = import.meta.env.VITE_ADMIN_PATH || "/secure-admin-portal-x7k9";

export default function App() {
  return (
    <Routes>
      {/* Public site */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:slug" element={<EventDetails />} />
        <Route path="/events/:slug/register" element={<EventRegister />} />
        <Route path="/activities" element={<Activities />} />
        <Route path="/team" element={<Team />} />
        <Route path="/achievements" element={<Achievements />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Private admin portal — only reachable via VITE_ADMIN_PATH */}
      <Route path={`${ADMIN_PATH}/login`} element={<Login basePath={ADMIN_PATH} />} />
      <Route element={<ProtectedRoute adminPath={ADMIN_PATH} />}>
        <Route path={ADMIN_PATH} element={<AdminLayout basePath={ADMIN_PATH} />}>
          <Route index element={<Dashboard />} />
          <Route path="events" element={<EventsManage />} />
          <Route path="activities" element={<ActivitiesManage />} />
          <Route path="team" element={<TeamManage />} />
          <Route path="achievements" element={<AchievementsManage />} />
          <Route path="gallery" element={<GalleryManage />} />
          <Route path="pages" element={<PagesManage />} />
          <Route path="registrations" element={<Registrations />} />
          <Route path="messages" element={<Messages />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Route>
    </Routes>
  );
}
