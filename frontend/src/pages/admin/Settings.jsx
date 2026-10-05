import { ShieldCheck, User, Mail, KeyRound } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Settings() {
  const { admin } = useAuth();

  return (
    <div className="max-w-2xl space-y-6">
      <div className="card p-6">
        <h3 className="mb-5 text-sm font-semibold uppercase tracking-wide text-navy-400">Account</h3>
        <div className="space-y-4 text-sm">
          <div className="flex items-center gap-3">
            <User className="h-4 w-4 text-royal-400" />
            <span className="text-navy-700">{admin?.name}</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-royal-400" />
            <span className="text-navy-700">{admin?.email}</span>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-4 w-4 text-royal-400" />
            <span className="badge bg-royal-500/15 text-royal-400">{admin?.role}</span>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-navy-400">
          <KeyRound className="h-4 w-4" /> Security Notes
        </h3>
        <ul className="list-disc space-y-2 pl-5 text-sm text-navy-600">
          <li>This admin portal is only reachable via a private, environment-configured URL that is never linked from the public site.</li>
          <li>Every admin API request carries a signed session token (issued at login, verified server-side by Google Apps Script on every request) — the private admin URL is never treated as the security boundary by itself.</li>
          <li>Passwords are salted and hashed (SHA-256 + a per-account random salt) in the Admins sheet — never stored or returned in plain text.</li>
          <li>To change your password or add another administrator, open the Admins sheet directly and update the passwordHash column (generate a new hash by running <code className="rounded bg-navy-50 px-1 py-0.5 text-xs">makePasswordHash_("newPassword")</code> from the Apps Script editor's console).</li>
        </ul>
      </div>
    </div>
  );
}

