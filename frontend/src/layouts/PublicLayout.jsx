import { Outlet } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import Navbar from "../components/public/Navbar";
import Footer from "../components/public/Footer";
import ScrollToTop from "../components/public/ScrollToTop";
import "../public-theme.css";

export default function PublicLayout() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="public-theme relative flex min-h-screen flex-col overflow-x-clip bg-[var(--color-background)] text-[var(--color-text)]">
        <ScrollToTop />
        <Navbar />
        <main className="relative z-10 flex-1">
          <Outlet />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
