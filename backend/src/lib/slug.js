function normalizeSlug(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function isSlugUniqueViolation(error) {
  return error?.code === "23505" && (
    error?.constraint === "events_slug_key" ||
    String(error?.message || "").toLowerCase().includes("slug")
  );
}

module.exports = { normalizeSlug, isSlugUniqueViolation };
