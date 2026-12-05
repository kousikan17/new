import { Link } from "react-router-dom";
import { Compass, ArrowLeft } from "lucide-react";
import SEO from "../../components/public/SEO";

export default function NotFound() {
  return (
    <>
      <SEO title="Page Not Found" />
      <section className="container-page flex min-h-[72vh] flex-col items-center justify-center py-20 text-center">
        <span className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#5C49C6]/50 bg-[#1A1A64]/75 text-[#22D3EE] shadow-[0_0_24px_rgba(34,211,238,0.22)]">
          <Compass className="h-8 w-8" />
        </span>
        <h1 className="font-display bg-gradient-to-r from-[#22D3EE] via-[#F8FAFC] to-[#5C49C6] bg-clip-text text-7xl font-bold tracking-tight text-transparent sm:text-9xl">
          404
        </h1>
        <p className="mt-4 mb-8 max-w-md text-base text-[#A1A1B5]">
          The page you are looking for does not exist or has moved to a different route.
        </p>
        <Link to="/" className="btn btn-pink">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>
      </section>
    </>
  );
}
