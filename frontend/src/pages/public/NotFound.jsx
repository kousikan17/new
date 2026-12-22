import { Link } from "react-router-dom";
import { Compass, ArrowLeft } from "lucide-react";
import SEO from "../../components/public/SEO";

export default function NotFound() {
  return (
    <>
      <SEO title="Page Not Found" />
      <section className="container-page flex min-h-[72vh] flex-col items-center justify-center py-20 text-center">
        <span className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E8DCC8] bg-[#F4D9A0]/70 text-[#5B4632] shadow-sm">
          <Compass className="h-8 w-8" />
        </span>
        <h1 className="font-display text-7xl font-bold tracking-tight text-[#5B4632] sm:text-9xl">
          404
        </h1>
        <p className="mt-4 mb-8 max-w-md text-base text-[#756B60]">
          The page you are looking for does not exist or has moved to a different route.
        </p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>
      </section>
    </>
  );
}
