import { Outlet } from "react-router-dom";
import Navbar from "../components/public/Navbar";
import Footer from "../components/public/Footer";
import ScrollToTop from "../components/public/ScrollToTop";
import Particles from "../components/Particles";
import "../public-theme.css";

export default function PublicLayout() {
  return (
    <div className="public-theme flex min-h-screen flex-col relative">
      <div className="fixed inset-0 z-[-1] pointer-events-none">
        <Particles
          particleColors={["#b38a42", "#7f1d1d", "#6f7780"]}
          particleCount={150}
          particleSpread={10}
          speed={0.1}
          particleBaseSize={100}
          moveParticlesOnHover={true}
          alphaParticles={false}
          disableRotation={false}
        />
      </div>
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
