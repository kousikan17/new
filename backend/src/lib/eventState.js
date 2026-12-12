const APP_TIMEZONE = "Asia/Kolkata";
const IST_OFFSET = "+05:30";

function normalizeDatePart(value) {
  if (!value) return null;
  const match = String(value).trim().match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : null;
}

function normalizeTimePart(value, fallback = "00:00:00") {
  if (!value) return fallback;
  const match = String(value).trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (!match) return fallback;
  const hh = match[1].padStart(2, "0");
  const mm = match[2].padStart(2, "0");
  const ss = (match[3] || "00").padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

function parseIstDateTime(dateValue, timeValue, fallbackTime = "00:00:00") {
  const datePart = normalizeDatePart(dateValue);
  if (!datePart) return null;
  const timePart = normalizeTimePart(timeValue, fallbackTime);
  const parsed = new Date(`${datePart}T${timePart}${IST_OFFSET}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function parseTimestampIst(value) {
  if (!value) return null;
  const raw = String(value).trim();
  if (!raw) return null;

  // Already includes Z or explicit +/-HH:MM offset
  if (/(Z|[+-]\d{2}:?\d{2})$/i.test(raw)) {
    const parsed = new Date(raw);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  // Normalize "YYYY-MM-DD HH:MM(:SS)" or "YYYY-MM-DDTHH:MM(:SS)" as Asia/Kolkata
  const match = raw.match(/^(\d{4}-\d{2}-\d{2})[T ](\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (match) {
    const iso = `${match[1]}T${match[2].padStart(2, "0")}:${match[3]}:${match[4] || "00"}${IST_OFFSET}`;
    const parsed = new Date(iso);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const dateOnly = normalizeDatePart(raw);
  if (dateOnly) {
    const parsed = new Date(`${dateOnly}T00:00:00${IST_OFFSET}`);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const fallback = new Date(raw);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

function toIstOffsetIso(value) {
  const parsed = parseTimestampIst(value);
  return parsed ? parsed.toISOString() : null;
}

function calculateEventSchedule(event, now = new Date()) {
  const nowMs = now instanceof Date ? now.getTime() : new Date(now).getTime();

  if (event.event_status === "draft" || event.event_status === "archived") {
    return {
      effective_status: event.event_status,
      schedule_status: event.event_status,
      registration_status: "closed",
      registration_open: false,
      event_start_at: null,
      event_end_at: null,
      registration_start_at: toIstOffsetIso(event.registration_start_date),
      registration_end_at: toIstOffsetIso(event.registration_end_date),
    };
  }

  const startDate = normalizeDatePart(event.date);
  const endDate = normalizeDatePart(event.end_date) || startDate;

  const eventStart = startDate
    ? parseIstDateTime(startDate, event.start_time, "00:00:00")
    : null;
  const eventEnd = endDate
    ? parseIstDateTime(endDate, event.end_time, "23:59:59")
    : null;

  let schedule_status = event.event_status === "completed" ? "completed" : "published";

  if (event.event_status === "completed") {
    schedule_status = "completed";
  } else if (eventStart && nowMs < eventStart.getTime()) {
    schedule_status = "scheduled";
  } else if (eventEnd && nowMs > eventEnd.getTime()) {
    schedule_status = "completed";
  } else if (eventStart) {
    schedule_status = "active";
  }

  const regStart = parseTimestampIst(event.registration_start_date);
  const regEnd = parseTimestampIst(event.registration_end_date);

  let registration_status = "not_enabled";
  let registration_open = false;

  if (event.registration_enabled) {
    if (schedule_status === "completed" || event.event_status === "registration_closed") {
      registration_status = "closed";
      registration_open = false;
    } else if (regStart && nowMs < regStart.getTime()) {
      registration_status = "upcoming";
      registration_open = false;
    } else if (regEnd && nowMs > regEnd.getTime()) {
      registration_status = "closed";
      registration_open = false;
    } else {
      registration_status = "open";
      registration_open = true;
    }
  }

  let effective_status;
  if (schedule_status === "completed") {
    effective_status = "completed";
  } else if (schedule_status === "active") {
    effective_status = "ongoing";
  } else if (registration_open) {
    effective_status = "registration_open";
  } else if (event.registration_enabled && registration_status === "closed") {
    effective_status = "registration_closed";
  } else if (schedule_status === "scheduled") {
    effective_status = "scheduled";
  } else {
    effective_status = event.event_status || "published";
  }

  return {
    effective_status,
    schedule_status,
    registration_status,
    registration_open,
    event_start_at: eventStart ? eventStart.toISOString() : null,
    event_end_at: eventEnd ? eventEnd.toISOString() : null,
    registration_start_at: regStart ? regStart.toISOString() : null,
    registration_end_at: regEnd ? regEnd.toISOString() : null,
  };
}

function calculateEventState(event, now = new Date()) {
  return calculateEventSchedule(event, now).effective_status;
}

function enrichEventWithState(event, now = new Date()) {
  if (!event) return event;
  return {
    ...event,
    ...calculateEventSchedule(event, now),
  };
}

module.exports = {
  APP_TIMEZONE,
  IST_OFFSET,
  parseIstDateTime,
  parseTimestampIst,
  calculateEventSchedule,
  calculateEventState,
  enrichEventWithState,
};
