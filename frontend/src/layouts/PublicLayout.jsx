import { Outlet } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import Navbar from "../components/public/Navbar";
import Footer from "../components/public/Footer";
import ScrollToTop from "../components/public/ScrollToTop";
import Particles from "../components/Particles";
import "../public-theme.css";

export default function PublicLayout() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="public-theme relative flex min-h-screen flex-col overflow-x-clip">
        <div className="pointer-events-none fixed inset-0 z-0 opacity-65">
          <Particles
            particleColors={["#22D3EE", "#5C49C6", "#453AA4", "#F43F75"]}
            particleCount={110}
            particleSpread={12}
            speed={0.07}
            particleBaseSize={85}
            moveParticlesOnHover={true}
            alphaParticles={true}
            disableRotation={false}
          />
        </div>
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
