import { Routes, Route } from "react-router-dom";

import PublicLayout from "./layouts/PublicLayout";
import ProtectedRoute from "./layouts/ProtectedRoute";
import AdminLayout from "./components/admin/AdminLayout";

import Home from "./pages/public/Home";
import About from "./pages/public/About";
import Events from "./pages/public/Events";
import SectionEventsPage from "./pages/public/SectionEventsPage";
import ChildEventDetails from "./pages/public/ChildEventDetails";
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
import ParentEventsManage from "./pages/admin/ParentEventsManage";
import ParentEventForm from "./pages/admin/ParentEventForm";
import EventCategoriesManage from "./pages/admin/EventCategoriesManage";
import ActivitiesManage from "./pages/admin/ActivitiesManage";
import FacultyManage from "./pages/admin/FacultyManage";
import OfficeBearersManage from "./pages/admin/OfficeBearersManage";
import AchievementsManage from "./pages/admin/AchievementsManage";
import GalleryManage from "./pages/admin/GalleryManage";
import PagesManage from "./pages/admin/PagesManage";
import Registrations from "./pages/admin/Registrations";
import Teams from "./pages/admin/Teams";
import Messages from "./pages/admin/Messages";
import Settings from "./pages/admin/Settings";

// The admin route is never hardcoded as "/admin" and never linked from any
// public page — it is only reachable by whoever has this environment value.
const ADMIN_PATH = import.meta.env.VITE_ADMIN_PATH || "/admin";

export default function App() {
  return (
    <Routes>
      {/* Public site */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/events" element={<Events />} />
        <Route path="/events/:sectionSlug" element={<SectionEventsPage />} />
        <Route path="/event/:slug" element={<ChildEventDetails />} />
        <Route path="/event/:slug/register" element={<EventRegister />} />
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
          <Route path="parent-events" element={<ParentEventsManage basePath={ADMIN_PATH} />} />
          <Route path="parent-events/add" element={<ParentEventForm basePath={ADMIN_PATH} />} />
          <Route path="parent-events/edit/:id" element={<ParentEventForm basePath={ADMIN_PATH} />} />
          <Route path="categories" element={<EventCategoriesManage />} />
          <Route path="activities" element={<ActivitiesManage />} />
          <Route path="faculty" element={<FacultyManage />} />
          <Route path="office-bearers" element={<OfficeBearersManage />} />
          <Route path="achievements" element={<AchievementsManage />} />
          <Route path="gallery" element={<GalleryManage />} />
          <Route path="pages" element={<PagesManage />} />
          <Route path="registrations" element={<Registrations />} />
          <Route path="teams" element={<Teams />} />
          <Route path="messages" element={<Messages />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Route>
    </Routes>
  );
}
