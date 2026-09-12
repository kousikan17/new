import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import SEO from "../../components/public/SEO";

export default function NotFound() {
  return (
    <>
      <SEO title="Page Not Found" />
      <section className="container-page flex min-h-[70vh] flex-col items-center justify-center text-center py-20">
        <span className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-50 text-navy-400">
          <Compass className="h-8 w-8" />
        </span>
        <h1 className="text-5xl font-bold text-navy-900 mb-3">404</h1>
        <p className="mb-8 max-w-sm text-navy-500">The page you're looking for doesn't exist or may have moved.</p>
        <Link to="/" className="btn-primary">
          Back to Home
        </Link>
      </section>
    </>
  );
}
