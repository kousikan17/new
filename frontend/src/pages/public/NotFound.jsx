import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import SEO from "../../components/public/SEO";

export default function NotFound() {
  return (
    <>
      <SEO title="Page Not Found" />
      <section className="container-page flex min-h-[70vh] flex-col items-center justify-center text-center py-20 bg-spider-navy">
        <span className="mb-8 flex h-20 w-20 items-center justify-center rounded-full bg-spider-red/10 text-spider-red border border-spider-red/30 shadow-[0_0_20px_rgba(225,6,0,0.2)]">
          <Compass className="h-10 w-10" />
        </span>
        <h1 className="font-display text-[15vw] sm:text-[12vw] font-bold text-spider-white leading-none uppercase tracking-tighter mb-4">404</h1>
        <p className="mb-10 max-w-sm text-spider-muted font-body uppercase tracking-widest text-sm font-semibold">The page you're looking for doesn't exist.</p>
        <Link to="/" className="btn-primary">
          Back to Home
        </Link>
      </section>
    </>
  );
}
