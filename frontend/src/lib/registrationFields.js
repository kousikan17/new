export const DEFAULT_REGISTRATION_FIELDS = [
  { key: "student_name", label: "Full Name", enabled: true, required: true },
  { key: "email", label: "Email", enabled: true, required: true },
  { key: "phone", label: "Phone Number", enabled: true, required: true },
  { key: "student_id", label: "Student ID", enabled: true, required: false },
  { key: "department", label: "Department", enabled: true, required: true },
  { key: "academic_year", label: "Year", enabled: true, required: true },
];

const DEFAULT_KEYS = new Set(DEFAULT_REGISTRATION_FIELDS.map((field) => field.key));

export function createCustomRegistrationField() {
  const key = typeof crypto !== "undefined" && crypto.randomUUID
    ? `custom_${crypto.randomUUID()}`
    : `custom_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  return { key, label: "", enabled: true, required: false, custom: true };
}

export function normalizeRegistrationFields(config) {
  const saved = Array.isArray(config) ? config : [];

  const defaults = DEFAULT_REGISTRATION_FIELDS.map((defaultField) => {
    const configured = saved.find((field) => field?.key === defaultField.key);
    const isIdentityField = defaultField.key === "student_name" || defaultField.key === "email";
    return {
      ...defaultField,
      ...(configured || {}),
      key: defaultField.key,
      label: configured?.label?.trim() || defaultField.label,
      enabled: isIdentityField || configured?.enabled !== false,
      required: isIdentityField || configured?.required === true || (!configured && defaultField.required),
    };
  });

  const customFields = saved
    .filter((field) => field?.key && !DEFAULT_KEYS.has(field.key))
    .map((field) => ({
      ...field,
      custom: true,
      label: typeof field.label === "string" ? field.label.trim() : "",
      enabled: field.enabled !== false,
      required: field.required === true,
    }));

  return [...defaults, ...customFields];
}

export function enabledRegistrationFields(config) {
  return normalizeRegistrationFields(config).filter((field) => field.enabled);
}

export function validateRegistrationFields(config) {
  const fields = normalizeRegistrationFields(config);
  const keys = new Set();
  const labels = new Set();

  for (const field of fields) {
    if (!field.key || keys.has(field.key)) return "Registration field identifiers must be unique.";
    keys.add(field.key);

    if (field.custom && !field.label) return "Custom field labels cannot be empty.";
    if (field.enabled && !field.label) return "Enabled registration fields need a label.";

    const normalizedLabel = field.label.toLowerCase();
    if (labels.has(normalizedLabel)) return `Duplicate registration field label: ${field.label}`;
    labels.add(normalizedLabel);
  }

  return null;
}
