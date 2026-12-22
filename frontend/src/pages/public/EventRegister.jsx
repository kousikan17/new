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
import { formatEventDate } from "../../lib/dateTime";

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

function createInitialMembers(count) {
  const safeCount = Math.max(1, Number(count) || 1);
  return Array.from({ length: safeCount }, (_, idx) => ({
    ...initialMember,
    custom_fields: {},
    is_team_leader: idx === 0,
  }));
}

export default function EventRegister() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [regMode, setRegMode] = useState("individual");
  const [teamName, setTeamName] = useState("");
  const [members, setMembers] = useState(() => createInitialMembers(1));
  const [form, setForm] = useState(initialMember);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    setLoading(true);
    publicApi
      .getEventBySlug(slug)
      .then((res) => {
        const ev = res.data.data;
        setEvent(ev);
        setRegMode(ev.registration_type === "team" ? "team" : "individual");
        const minSize = Math.max(1, Number(ev.min_team_size) || 1);
        setMembers(createInitialMembers(minSize));
      })
      .catch(() => setError("This event could not be found."))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Loader label="Loading registration..." />;
  if (error || !event) return <ErrorState message={error || "Event not found."} />;

  const isRegOpen = Boolean(event.registration_enabled) && (event.registration_open ?? event.effective_status === "registration_open");
  if (!isRegOpen) return <Navigate to={`/event/${slug}`} replace />;

  const minTeamSize = Math.max(1, Number(event.min_team_size) || 1);
  const maxTeamSize = Math.max(minTeamSize, Number(event.max_team_size) || 4);
  const registrationFields = enabledRegistrationFields(event.custom_fields);

  const handleIndivChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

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
    if (members.length < maxTeamSize) {
      setMembers([...members, { ...initialMember, custom_fields: {}, is_team_leader: false }]);
    }
  };

  const removeMember = (index) => {
    if (members.length > minTeamSize) {
      const updated = members.filter((_, i) => i !== index);
      if (!updated.some((m) => m.is_team_leader)) {
        updated[0].is_team_leader = true;
      }
      setMembers(updated);
    }
  };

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
      if (members.length < minTeamSize) {
        setSubmitError(`This event requires at least ${minTeamSize} team member${minTeamSize === 1 ? "" : "s"}.`);
        return;
      }
      if (members.length > maxTeamSize) {
        setSubmitError(`Maximum allowed team size is ${maxTeamSize}.`);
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
        setSubmitError(res.data.message || "Registration failed. Please try again.");
      }
    } catch (err) {
      setSubmitError(
        err.response?.data?.message || "Registration failed. Please check your connection and try again."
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
          className="nexus-card relative w-full max-w-md overflow-hidden p-10 text-center"
        >
          <span className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#C8792C]/40 bg-[#F4D9A0]/70 text-[#5B4632] shadow-sm">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <h1 className="font-display mb-2 text-2xl font-bold text-[#5B4632]">
            Registration Confirmed
          </h1>
          <p className="mb-6 text-sm text-[#756B60]">
            You are registered for {event.title}. Your confirmation reference is saved below.
          </p>
          <div className="mb-6 rounded-2xl border border-[#E8DCC8] bg-[#FFFAF2] px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C8792C]">
              {regMode === "team" ? "Team ID" : "Registration ID"}
            </p>
            <p className="mt-1 font-mono text-lg font-semibold text-[#5B4632]">{success}</p>
          </div>
          <Link to={`/event/${slug}`} className="btn btn-outline w-full justify-center">
            Back to Event
          </Link>
        </motion.div>
      </section>
    );
  }

  const displayTime =
    [event.start_time?.slice(0, 5), event.end_time?.slice(0, 5)].filter(Boolean).join(" - ") || "TBD";

  const renderMemberForm = (member, index, isTeam = false) => (
    <div key={index} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        {registrationFields.map((field) => (
          <div key={field.key}>
            <label className="label">
              {field.label}
              {field.required && <span className="text-[#C8792C]"> *</span>}
            </label>
            {field.custom && field.type === "select" ? (
              <select
                value={member.custom_fields?.[field.key] || ""}
                onChange={(e) => handleCustomFieldChange(index, field.key, e.target.value, isTeam)}
                className="input"
                required={field.required}
              >
                <option value="" disabled>
                  Select {field.label}
                </option>
                {(field.options || "")
                  .split(",")
                  .map((option) => option.trim())
                  .filter(Boolean)
                  .map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
              </select>
            ) : field.key === "academic_year" ? (
              <select
                value={member[field.key] || ""}
                onChange={(e) =>
                  isTeam
                    ? handleMemberChange(index, field.key, e.target.value)
                    : handleIndivChange({ target: { name: field.key, value: e.target.value } })
                }
                className="input"
                required={field.required}
              >
                <option value="" disabled>
                  Select year
                </option>
                {YEAR_OPTIONS.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type={field.key === "email" ? "email" : field.type === "url" ? "url" : "text"}
                value={field.custom ? member.custom_fields?.[field.key] || "" : member[field.key] || ""}
                onChange={(e) =>
                  field.custom
                    ? handleCustomFieldChange(index, field.key, e.target.value, isTeam)
                    : isTeam
                      ? handleMemberChange(index, field.key, e.target.value)
                      : handleIndivChange({ target: { name: field.key, value: e.target.value } })
                }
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

  return (
    <>
      <SEO
        title={`Register — ${event.title}`}
        description={`Register for ${event.title} hosted by CTUG Association.`}
      />

      <section className="container-page py-14 lg:py-20">
        <Link
          to={`/event/${slug}`}
          className="mb-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5B4632] hover:text-[#C8792C] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Event
        </Link>

        <div className="grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="nexus-card border-t-4 border-t-[#5B4632] p-7">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#C8792C]">
                Registration Summary
              </h3>
              <h2 className="font-display mb-5 text-2xl font-bold text-[#5B4632]">{event.title}</h2>
              <ul className="space-y-3.5 text-sm text-[#756B60]">
                <li className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-[#C8792C]" />
                  {formatEventDate(event.date, event.end_date, { day: "numeric", month: "long", year: "numeric" })}
                </li>
                <li className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-[#C8792C]" /> {displayTime}
                </li>
                <li className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-[#C8792C]" /> {event.venue || "TBD"}
                </li>
              </ul>

              {event.registration_instructions && (
                <div className="mt-6 rounded-2xl border border-[#E8DCC8] bg-[#FFFAF2] p-4 text-sm text-[#29231D]">
                  <strong className="mb-1 block text-xs uppercase tracking-wider text-[#5B4632]">
                    Instructions
                  </strong>
                  <p className="text-[#756B60]">{event.registration_instructions}</p>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-3">
            <form onSubmit={handleSubmit} className="nexus-card border-t-4 border-t-[#C8792C] p-6 sm:p-8">
              <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <h1 className="font-display text-2xl font-bold text-[#5B4632]">Event Registration</h1>

                {event.registration_type === "both" && (
                  <div className="flex rounded-xl border border-[#E8DCC8] bg-[#FFFAF2] p-1">
                    <button
                      type="button"
                      onClick={() => setRegMode("individual")}
                      className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                        regMode === "individual"
                          ? "bg-[#5B4632] text-[#FFFFFF] shadow-sm"
                          : "text-[#756B60] hover:text-[#5B4632]"
                      }`}
                    >
                      <User className="mr-1.5 -mt-0.5 inline h-3.5 w-3.5" /> Individual
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegMode("team")}
                      className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                        regMode === "team"
                          ? "bg-[#5B4632] text-[#FFFFFF] shadow-sm"
                          : "text-[#756B60] hover:text-[#5B4632]"
                      }`}
                    >
                      <Users className="mr-1.5 -mt-0.5 inline h-3.5 w-3.5" /> Team
                    </button>
                  </div>
                )}
              </div>

              {submitError && (
                <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {submitError}
                </div>
              )}

              {regMode === "individual" ? (
                <div className="space-y-6">{renderMemberForm(form, 0, false)}</div>
              ) : (
                <div className="space-y-8">
                  <div>
                    <label className="label">Team Name</label>
                    <input
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      className="input"
                      placeholder="Enter your team name"
                      required
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8DCC8] pb-4">
                      <h3 className="flex items-center gap-2 font-semibold text-[#5B4632]">
                        <Users className="h-5 w-5 text-[#C8792C]" />
                        Team Members ({members.length}/{maxTeamSize})
                        <span className="text-xs font-normal text-[#756B60]">
                          (Min {minTeamSize}, Max {maxTeamSize})
                        </span>
                      </h3>
                      {members.length < maxTeamSize && (
                        <button type="button" onClick={addMember} className="btn btn-outline px-4 py-1.5 text-xs">
                          <Plus className="h-4 w-4" /> Add Member
                        </button>
                      )}
                    </div>

                    {members.map((member, index) => (
                      <div
                        key={index}
                        className="rounded-2xl border border-[#E8DCC8] bg-[#FFFAF2] p-5"
                      >
                        <div className="mb-5 flex items-center justify-between border-b border-[#E8DCC8] pb-3">
                          <div className="flex items-center gap-3">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#E8DCC8] bg-[#F4D9A0] text-xs font-bold text-[#5B4632]">
                              {index + 1}
                            </span>
                            <span className="font-medium text-[#5B4632]">Member {index + 1}</span>
                            {member.is_team_leader ? (
                              <span className="rounded-full border border-[#C8792C] bg-[#C8792C] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#29231D]">
                                Leader
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setLeader(index)}
                                className="text-xs text-[#5B4632] underline underline-offset-2 hover:text-[#C8792C]"
                              >
                                Set as Leader
                              </button>
                            )}
                          </div>
                          {members.length > minTeamSize && (
                            <button
                              type="button"
                              onClick={() => removeMember(index)}
                              className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                              aria-label={`Remove member ${index + 1}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>

                        {renderMemberForm(member, index, true)}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-8">
                <button type="submit" disabled={submitting} className="btn btn-primary w-full py-3.5">
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Submitting Registration...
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
