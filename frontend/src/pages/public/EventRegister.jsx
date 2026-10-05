import { useEffect, useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  MapPin,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Plus,
  Trash2,
  Users,
  User,
} from "lucide-react";
import Loader from "../../components/public/Loader";
import ErrorState from "../../components/public/ErrorState";
import SEO from "../../components/public/SEO";
import { publicApi } from "../../services/api";
import { enabledRegistrationFields } from "../../lib/registrationFields";

const YEAR_OPTIONS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];

const initialMember = {
  student_name: "",
  email: "",
  phone: "",
  student_id: "",
  department: "",
  academic_year: "",
  custom_fields: {},
};

export default function EventRegister() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [regMode, setRegMode] = useState("individual"); // "individual" or "team"
  const [teamName, setTeamName] = useState("");
  const [members, setMembers] = useState([
    { ...initialMember, is_team_leader: true },
  ]);

  // Individual fields (same as member 0)
  const [form, setForm] = useState(initialMember);
  
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [success, setSuccess] = useState(null); // stores team_id or member id

  useEffect(() => {
    setLoading(true);
    publicApi
      .getEventBySlug(slug)
      .then((res) => {
        const ev = res.data.data;
        setEvent(ev);
        setRegMode(ev.registration_type === "team" ? "team" : "individual");
      })
      .catch(() => setError("This event could not be found."))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Loader label="Loading event..." />;
  if (error || !event)
    return <ErrorState message={error || "Event not found."} />;

  const isRegOpen =
    event.registration_enabled &&
    event.effective_status === "registration_open";
  if (!isRegOpen) return <Navigate to={`/event/${slug}`} replace />;

  const registrationFields = enabledRegistrationFields(event.custom_fields);

  const handleIndivChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleMemberChange = (index, field, value) => {
    const updated = [...members];
    updated[index][field] = value;
    setMembers(updated);
  };

  const handleCustomFieldChange = (index, key, value, isTeam) => {
    if (isTeam) {
      const updated = [...members];
      updated[index] = {
        ...updated[index],
        custom_fields: { ...(updated[index].custom_fields || {}), [key]: value },
      };
      setMembers(updated);
      return;
    }

    setForm((current) => ({
      ...current,
      custom_fields: { ...(current.custom_fields || {}), [key]: value },
    }));
  };

  const addMember = () => {
    if (members.length < (event.max_team_size || 4)) {
      setMembers([...members, { ...initialMember, is_team_leader: false }]);
    }
  };

  const removeMember = (index) => {
    if (members.length > 1) {
      const updated = members.filter((_, i) => i !== index);
      // Ensure leader exists
      if (!updated.some((m) => m.is_team_leader)) {
        updated[0].is_team_leader = true;
      }
      setMembers(updated);
    }
  }

  const setLeader = (index) => {
    setMembers(members.map((m, i) => ({ ...m, is_team_leader: i === index })));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);

    let payload = {
      event_id: event.id,
      registration_type: regMode,
    };

    if (regMode === "individual") {
      const missingField = registrationFields.find((field) => field.required && !form[field.key]);
      if (missingField) {
        setSubmitError(`Please fill in ${missingField.label}.`);
        return;
      }
      payload = { ...payload, ...form };
    } else {
      if (!teamName) {
        setSubmitError("Please provide a Team Name.");
        return;
      }
      for (let i = 0; i < members.length; i++) {
        const m = members[i];
        const missingField = registrationFields.find((field) => field.required && !m[field.key]);
        if (missingField) {
          setSubmitError(`Please fill in ${missingField.label} for member ${i + 1}.`);
          return;
        }
      }
      payload.team_name = teamName;
      payload.members = members;
    }

    setSubmitting(true);
    try {
      const res = await publicApi.registerEvent(payload);

      if (res.data.success) {
        setSuccess(res.data.data.team_id || res.data.data.id);
      } else {
        setSubmitError(
          res.data.message || "Registration failed. Please try again.",
        );
      }
    } catch (err) {
      setSubmitError(
        err.response?.data?.message ||
          "Registration failed. Please check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <section className="container-page flex min-h-[70vh] items-center justify-center py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card w-full max-w-md p-10 text-center relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-spider-blue/20 blur-[50px] pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-spider-red/20 blur-[50px] pointer-events-none"></div>
          <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-spider-blue/20 text-spider-blue-bright ring-1 ring-spider-blue/40 shadow-[0_0_15px_rgba(0,168,255,0.4)]">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <h1 className="text-2xl font-bold text-spider-white mb-2 italic">
            Registration Successful
          </h1>
          <p className="text-spider-muted mb-6">
            You're registered for {event.title}. A confirmation has been
            recorded.
          </p>
          <div className="rounded-xl border border-spider-blue/30 bg-spider-blue/10 px-4 py-3 mb-6 relative">
            <p className="text-xs text-spider-blue-bright uppercase tracking-wide">
              {regMode === "team" ? "Team ID" : "Registration ID"}
            </p>
            <p className="font-mono text-lg font-semibold text-spider-white">
              {success}
            </p>
          </div>
          <Link to={`/event/${slug}`} className="btn-outline w-full justify-center">
            Back to event
          </Link>
        </motion.div>
      </section>
    );
  }

  const dateObj = event.date ? new Date(event.date) : null;
  const displayTime =
    [event.start_time?.slice(0, 5), event.end_time?.slice(0, 5)]
      .filter(Boolean)
      .join(" - ") || "TBD";

  const renderMemberForm = (member, index, isTeam = false) => {
    return (
      <div key={index} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          {registrationFields.map((field) => (
            <div key={field.key}>
              <label className="label">{field.label}{field.required && <span className="text-spider-red"> *</span>}</label>
              {field.custom && field.type === "select" ? (
                <select
                  value={member.custom_fields?.[field.key] || ""}
                  onChange={(e) => handleCustomFieldChange(index, field.key, e.target.value, isTeam)}
                  className="input"
                  required={field.required}
                >
                  <option value="" disabled>Select {field.label}</option>
                  {(field.options || "").split(",").map((option) => option.trim()).filter(Boolean).map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              ) : field.key === "academic_year" ? (
                <select
                  value={member[field.key] || ""}
                  onChange={(e) => isTeam ? handleMemberChange(index, field.key, e.target.value) : handleIndivChange({ target: { name: field.key, value: e.target.value } })}
                  className="input"
                  required={field.required}
                >
                  <option value="" disabled>Select year</option>
                  {YEAR_OPTIONS.map((year) => <option key={year} value={year}>{year}</option>)}
                </select>
              ) : (
                <input
                  type={field.key === "email" ? "email" : field.type === "url" ? "url" : "text"}
                  value={field.custom ? member.custom_fields?.[field.key] || "" : member[field.key] || ""}
                  onChange={(e) => field.custom ? handleCustomFieldChange(index, field.key, e.target.value, isTeam) : isTeam ? handleMemberChange(index, field.key, e.target.value) : handleIndivChange({ target: { name: field.key, value: e.target.value } })}
                  className="input"
                  placeholder={field.label}
                  required={field.required}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      <SEO
        title={`Register — ${event.title}`}
        description={`Register for ${event.title} hosted by CTUG Association.`}
      />

      <section className="container-page py-14 relative">
        <Link
          to={`/event/${slug}`}
          className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-spider-muted hover:text-spider-blue-bright transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to event
        </Link>

        <div className="grid gap-10 lg:grid-cols-5 relative z-10">
          <div className="lg:col-span-2">
            <div className="card p-6 border-t-2 border-t-spider-red">
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-wide text-spider-muted">
                Registration Summary
              </h3>
              <h2 className="text-lg font-semibold text-spider-white mb-4 italic">
                {event.title}
              </h2>
              <ul className="space-y-3 text-sm text-spider-muted">
                <li className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 text-spider-blue-bright" />
                  {dateObj
                    ? dateObj.toLocaleDateString(undefined, {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })
                    : "Date TBD"}
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-spider-blue-bright" /> {displayTime}
                </li>
                <li className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-spider-blue-bright" />{" "}
                  {event.venue || "TBD"}
                </li>
              </ul>

              {event.registration_instructions && (
                <div className="mt-6 p-4 rounded-xl bg-spider-blue/10 border border-spider-blue/30 text-spider-white text-sm">
                  <strong className="block text-spider-blue-bright mb-1 italic">
                    Instructions:
                  </strong>
                  {event.registration_instructions}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-3">
            <form onSubmit={handleSubmit} className="card p-6 sm:p-8 border-t-2 border-t-spider-blue">
              <div className="flex items-center justify-between mb-8">
                <h1 className="text-xl font-bold text-spider-white italic">
                  Event Registration
                </h1>

                {event.registration_type === "both" && (
                  <div className="flex p-1 bg-spider-black/50 border border-spider-blue/20 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setRegMode("individual")}
                      className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors ${regMode === "individual" ? "bg-spider-blue/20 text-spider-white shadow-[0_0_10px_rgba(0,87,184,0.3)] border border-spider-blue" : "text-spider-muted hover:text-spider-white"}`}
                    >
                      <User className="w-4 h-4 inline mr-1.5 -mt-0.5" />{" "}
                      Individual
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegMode("team")}
                      className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-colors ${regMode === "team" ? "bg-spider-blue/20 text-spider-white shadow-[0_0_10px_rgba(0,87,184,0.3)] border border-spider-blue" : "text-spider-muted hover:text-spider-white"}`}
                    >
                      <Users className="w-4 h-4 inline mr-1.5 -mt-0.5" /> Team
                    </button>
                  </div>
                )}
              </div>

              {submitError && (
                <div className="rounded-xl bg-spider-red/20 px-4 py-3 text-sm text-spider-red border border-spider-red/30 mb-6">
                  {submitError}
                </div>
              )}

              {regMode === "individual" ? (
                <div className="space-y-6">
                  {renderMemberForm(form, 0, false)}
                </div>
              ) : (
                <div className="space-y-8">
                  <div>
                    <label className="label">Team Name</label>
                    <input
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      className="input"
                      placeholder="Awesome Coders"
                      required
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-spider-blue/20 pb-4">
                      <h3 className="font-semibold text-spider-white flex items-center gap-2">
                        <Users className="w-5 h-5 text-spider-blue-bright" />
                        Team Members ({members.length}/
                        {event.max_team_size || 4})
                      </h3>
                      {members.length < (event.max_team_size || 4) && (
                        <button
                          type="button"
                          onClick={addMember}
                          className="btn-outline text-sm py-1.5 px-3 flex items-center"
                        >
                          <Plus className="w-4 h-4 mr-1" /> Add Member
                        </button>
                      )}
                    </div>

                    {members.map((member, index) => (
                      <div
                        key={index}
                        className="bg-spider-navy border border-spider-blue/20 rounded-xl p-5 relative"
                      >
                        <div className="flex items-center justify-between mb-5 pb-3 border-b border-spider-blue/10">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-spider-blue/20 text-spider-blue-bright border border-spider-blue/40 text-xs font-bold">
                              {index + 1}
                            </span>
                            <span className="font-medium text-spider-white">
                              Member {index + 1}
                            </span>
                            {member.is_team_leader ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-spider-red/20 text-spider-red border border-spider-red/30 shadow-[0_0_5px_rgba(225,6,0,0.3)]">
                                Leader
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setLeader(index)}
                                className="text-xs text-spider-blue-bright hover:text-spider-white underline underline-offset-2 transition-colors"
                              >
                                Set as Leader
                              </button>
                            )}
                          </div>
                          {members.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeMember(index)}
                              className="text-spider-red hover:text-red-400 p-1 rounded hover:bg-spider-red/10 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        {renderMemberForm(member, index, true)}

                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-10">
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full py-3"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin mr-2 inline" />{" "}
                      Submitting Registration...
                    </>
                  ) : regMode === "team" ? (
                    "Register Team"
                  ) : (
                    "Complete Registration"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
