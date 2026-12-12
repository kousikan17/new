export const APP_TIMEZONE = "Asia/Kolkata";
const IST_OFFSET = "+05:30";

export function parseIstDate(dateStr, timeStr = "00:00:00") {
  if (!dateStr) return null;
  const datePart = String(dateStr).trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) return null;
  const match = String(timeStr || "00:00:00").trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  const hh = match ? match[1].padStart(2, "0") : "00";
  const mm = match ? match[2].padStart(2, "0") : "00";
  const ss = match ? (match[3] || "00").padStart(2, "0") : "00";
  const parsed = new Date(`${datePart}T${hh}:${mm}:${ss}${IST_OFFSET}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatIstInput(value) {
  if (!value) return "";
  const raw = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw)) return raw;
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw.slice(0, 16);

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const hour = map.hour === "24" ? "00" : map.hour;
  return `${map.year}-${map.month}-${map.day}T${hour}:${map.minute}`;
}

export function toIstTimestamp(localInput) {
  if (!localInput) return null;
  const raw = String(localInput).trim();
  if (!raw) return null;
  if (/(Z|[+-]\d{2}:?\d{2})$/i.test(raw)) return raw;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw)) {
    return `${raw}:00${IST_OFFSET}`;
  }
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(raw)) {
    return `${raw}${IST_OFFSET}`;
  }
  return raw;
}

export function formatEventDate(dateStr, endDateStr = null, options = { day: "numeric", month: "short", year: "numeric" }) {
  const start = parseIstDate(dateStr);
  if (!start) return "Date TBD";
  const fmt = new Intl.DateTimeFormat("en-US", { timeZone: APP_TIMEZONE, ...options });
  const startLabel = fmt.format(start);
  const end = endDateStr && String(endDateStr).slice(0, 10) !== String(dateStr).slice(0, 10)
    ? parseIstDate(endDateStr)
    : null;
  return end ? `${startLabel} – ${fmt.format(end)}` : startLabel;
}

export function formatIstDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: APP_TIMEZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date) + " IST";
}
