const BLOCKED_KEYS = new Set(["__proto__", "constructor", "prototype"]);

const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const isDangerousKey = (key) =>
  key.startsWith("$") || key.includes(".") || BLOCKED_KEYS.has(key);

const stripDangerousKeys = (value) => {
  if (Array.isArray(value)) {
    return value.map(stripDangerousKeys);
  }
  if (!isPlainObject(value)) {
    return value;
  }
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !isDangerousKey(key))
      .map(([key, nestedValue]) => [key, stripDangerousKeys(nestedValue)]),
  );
};

export const sanitizeBody = (req, res, next) => {
  if (req.body && typeof req.body === "object") {
    req.body = stripDangerousKeys(req.body);
  }
  next();
};
