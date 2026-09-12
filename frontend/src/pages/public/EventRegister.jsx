import { useEffect, useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, Clock, MapPin, ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import SEO from "../../components/public/SEO";
import { publicApi, registrationApi } from "../../services/api";

const YEAR_OPTIONS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

const initialForm = { name: "", email: "", phone: "", department: "", year: "" };

export default function EventRegister() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    setLoading(true);
    publicApi
      .getEventBySlug(slug)
      .then((res) => setEvent(res.data.event))
      .catch(() => setError("This event could not be found."))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Loader label="Loading event..." />;
  if (error || !event) return <ErrorState message={error || "Event not found."} />;
  if (!event.registrationEnabled) return <Navigate to={`/events/${slug}`} replace />;

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);

    if (!form.name || !form.email || !form.phone || !form.department || !form.year) {
      setSubmitError("Please fill in all fields.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await registrationApi.register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        department: form.department,
        year: form.year,
        eventId: event.id,
        eventName: event.title,
        registrationDate: new Date().toISOString(),
      });

      if (res.data.success) {
        setSuccess(res.data.registrationId);
      } else {
        setSubmitError(res.data.message || "Registration failed. Please try again.");
      }
    } catch (err) {
      setSubmitError("Registration failed. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <section className="container-page flex min-h-[70vh] items-center justify-center py-20">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card w-full max-w-md p-10 text-center">
          <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-mint-400/15 text-mint-400 ring-1 ring-mint-400/30">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <h1 className="text-2xl font-bold text-slate-50 mb-2">Registration Successful</h1>
          <p className="text-slate-400 mb-6">You're registered for {event.title}. A confirmation has been recorded.</p>
          <div className="rounded-xl border border-white/8 bg-white/5 px-4 py-3 mb-6">
            <p className="text-xs text-slate-500 uppercase tracking-wide">Registration ID</p>
            <p className="font-mono text-lg font-semibold text-electric-300">{success}</p>
          </div>
          <Link to={`/events/${slug}`} className="btn-outline w-full">
            Back to event
          </Link>
        </motion.div>
      </section>
    );
  }

  const dateObj = new Date(event.date);

  return (
    <>
      <SEO title={`Register — ${event.title}`} description={`Register for ${event.title} hosted by CTUG Association.`} />

      <section className="container-page py-14">
        <Link to={`/events/${slug}`} className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-navy-500 hover:text-royal-400">
          <ArrowLeft className="h-4 w-4" /> Back to event
        </Link>

        <div className="grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="card p-6">
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Registration Summary</h3>
              <h2 className="text-lg font-semibold text-slate-50 mb-4">{event.title}</h2>
              <ul className="space-y-3 text-sm text-slate-300">
                <li className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 text-royal-400" />
                  {dateObj.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-royal-400" /> {event.time}
                </li>
                <li className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-royal-400" /> {event.venue}
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-3">
            <form onSubmit={handleSubmit} className="card space-y-5 p-6 sm:p-8">
              <h1 className="text-xl font-bold text-slate-50">Event Registration</h1>

              {submitError && <div className="rounded-xl bg-red-400/15 px-4 py-3 text-sm text-red-300">{submitError}</div>}

              <div>
                <label className="label" htmlFor="name">Full Name</label>
                <input id="name" name="name" value={form.name} onChange={handleChange} className="input" placeholder="Jane Doe" required />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="email">Email</label>
                  <input id="email" type="email" name="email" value={form.email} onChange={handleChange} className="input" placeholder="jane@example.com" required />
                </div>
                <div>
                  <label className="label" htmlFor="phone">Phone</label>
                  <input id="phone" name="phone" value={form.phone} onChange={handleChange} className="input" placeholder="9876543210" required />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="department">Department</label>
                  <input id="department" name="department" value={form.department} onChange={handleChange} className="input" placeholder="Computer Science" required />
                </div>
                <div>
                  <label className="label" htmlFor="year">Year</label>
                  <select id="year" name="year" value={form.year} onChange={handleChange} className="input" required>
                    <option value="" disabled>Select year</option>
                    {YEAR_OPTIONS.map((y) => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-gold w-full">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
                  </>
                ) : (
                  "Complete Registration"
                )}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
