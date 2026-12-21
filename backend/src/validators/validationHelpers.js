// =====================================================
// VALIDATION HELPERS
// =====================================================
// Small validation toolkit (no extra npm package).
//
// How it works:
//   const v = new Validator(req.body);
//   v.string("title", { required: true, min: 3, max: 255 });
//   const cleaned = v.done();
//
// - Only the fields you read are copied to the cleaned
//   object. Any other field sent by the client (for
//   example createdBy or schoolId) is dropped. This
//   protects against mass-assignment.
// - done() throws an AppError (400) with all messages.
// =====================================================

const fs = require("fs");

const AppError = require("../utils/AppError");

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

class Validator {
  constructor(source, prefix = "") {
    this.source = isPlainObject(source) ? source : {};
    this.prefix = prefix;
    this.errors = [];
    this.out = {};
  }

  // ---------------------------------------------------
  // INTERNAL
  // ---------------------------------------------------

  fail(field, message) {
    this.errors.push(`${this.prefix}${field} ${message}`);
  }

  // Returns { skip: true } when there is nothing to check.
  // An empty string is treated like "not sent"
  // (or null when the field is nullable).
  _read(field, { required = false, nullable = false } = {}) {
    let raw = this.source[field];

    if (raw === "") {
      raw = nullable ? null : undefined;
    }

    if (raw === undefined) {
      if (required) {
        this.fail(field, "is required.");
      }
      return { skip: true };
    }

    if (raw === null) {
      if (nullable) {
        this.out[field] = null;
        return { skip: true };
      }

      if (required) {
        this.fail(field, "is required.");
      } else {
        this.fail(field, "cannot be empty.");
      }
      return { skip: true };
    }

    return { raw };
  }

  _set(field, value) {
    this.out[field] = value;
    return value;
  }

  // ---------------------------------------------------
  // TYPES
  // ---------------------------------------------------

  string(field, { required = false, nullable = false, min = 1, max = 255 } = {}) {
    const { skip, raw } = this._read(field, { required, nullable });
    if (skip) return undefined;

    if (typeof raw !== "string") {
      this.fail(field, "must be text.");
      return undefined;
    }

    const value = raw.trim();

    if (value.length < min || value.length > max) {
      this.fail(field, `must be between ${min} and ${max} characters.`);
      return undefined;
    }

    return this._set(field, value);
  }

  uuid(field, { required = false, nullable = false } = {}) {
    const { skip, raw } = this._read(field, { required, nullable });
    if (skip) return undefined;

    if (typeof raw !== "string" || !UUID_REGEX.test(raw.trim())) {
      this.fail(field, "must be a valid ID.");
      return undefined;
    }

    return this._set(field, raw.trim().toLowerCase());
  }
    email(field, { required = false, nullable = false } = {}) {
    const { skip, raw } = this._read(field, { required, nullable });
    if (skip) return undefined;

    if (typeof raw !== "string") {
      this.fail(field, "must be text.");
      return undefined;
    }

    const value = raw.trim().toLowerCase();

    if (value.length > 255 || !EMAIL_REGEX.test(value)) {
      this.fail(field, "must be a valid email address.");
      return undefined;
    }

    return this._set(field, value);
  }

  // Optional by default. Empty text becomes null.
  phone(field, { required = false, nullable = true } = {}) {
    const { skip, raw } = this._read(field, { required, nullable });
    if (skip) return undefined;

    if (typeof raw !== "string" || !PHONE_REGEX.test(raw.trim())) {
      this.fail(field, "must be a valid phone number (7 to 20 digits, + - ( ) allowed).");
      return undefined;
    }

    return this._set(field, raw.trim());
  }

  int(field, { required = false, nullable = false, min = 0, max = 2147483647 } = {}) {
    const { skip, raw } = this._read(field, { required, nullable });
    if (skip) return undefined;

    let value = raw;

    if (typeof raw === "string" && /^-?\d+$/.test(raw.trim())) {
      value = Number(raw.trim());
    }

    if (!Number.isInteger(value)) {
      this.fail(field, "must be a whole number.");
      return undefined;
    }

    if (value < min || value > max) {
      this.fail(field, `must be between ${min} and ${max}.`);
      return undefined;
    }

    return this._set(field, value);
  }

  // Decimal number with at most 2 decimal places.
  number(field, { required = false, nullable = false, min = 0, max = 99999.99 } = {}) {
    const { skip, raw } = this._read(field, { required, nullable });
    if (skip) return undefined;

    let value = raw;

    if (typeof raw === "string" && raw.trim() !== "") {
      value = Number(raw.trim());
    }

    if (typeof value !== "number" || !Number.isFinite(value)) {
      this.fail(field, "must be a number.");
      return undefined;
    }

    if (Math.abs(value * 100 - Math.round(value * 100)) > 1e-6) {
      this.fail(field, "can have at most 2 decimal places.");
      return undefined;
    }

    if (value < min || value > max) {
      this.fail(field, `must be between ${min} and ${max}.`);
      return undefined;
    }

    return this._set(field, Math.round(value * 100) / 100);
  }

  boolean(field, { required = false, nullable = false } = {}) {
    const { skip, raw } = this._read(field, { required, nullable });
    if (skip) return undefined;

    if (raw === true || raw === "true") return this._set(field, true);
    if (raw === false || raw === "false") return this._set(field, false);

    this.fail(field, "must be true or false.");
    return undefined;
  }

  date(field, { required = false, nullable = false } = {}) {
    const { skip, raw } = this._read(field, { required, nullable });
    if (skip) return undefined;

    const value = raw instanceof Date ? raw : new Date(raw);

    if (
      (typeof raw !== "string" && !(raw instanceof Date)) ||
      Number.isNaN(value.getTime()) ||
      value.getUTCFullYear() < 2000 ||
      value.getUTCFullYear() > 2100
    ) {
      this.fail(field, "must be a valid date and time.");
      return undefined;
    }

    return this._set(field, value);
  }

  enumOf(field, allowed, { required = false, nullable = false } = {}) {
    const { skip, raw } = this._read(field, { required, nullable });
    if (skip) return undefined;

    if (!allowed.includes(raw)) {
      this.fail(field, `must be one of: ${allowed.join(", ")}.`);
      return undefined;
    }

    return this._set(field, raw);
  }

  // ---------------------------------------------------
  // ARRAYS
  // ---------------------------------------------------

  uuidArray(field, { required = false, min = 0, max = 500 } = {}) {
    const { skip, raw } = this._read(field, { required });
    if (skip) return undefined;

    if (!Array.isArray(raw)) {
      this.fail(field, "must be a list.");
      return undefined;
    }

    const ids = [];

    for (const item of raw) {
      if (typeof item !== "string" || !UUID_REGEX.test(item.trim())) {
        this.fail(field, "must contain only valid IDs.");
        return undefined;
      }
      ids.push(item.trim().toLowerCase());
    }

    const unique = [...new Set(ids)];

    if (unique.length < min || unique.length > max) {
      this.fail(field, `must contain between ${min} and ${max} items.`);
      return undefined;
    }

    return this._set(field, unique);
  }

  stringArray(field, { required = false, min = 0, max = 20, itemMax = 500 } = {}) {
    const { skip, raw } = this._read(field, { required });
    if (skip) return undefined;

    if (!Array.isArray(raw)) {
      this.fail(field, "must be a list.");
      return undefined;
    }

    const items = [];

    for (const item of raw) {
      if (typeof item !== "string" || item.trim().length === 0) {
        this.fail(field, "must contain only non-empty text.");
        return undefined;
      }

      if (item.trim().length > itemMax) {
        this.fail(field, `items cannot be longer than ${itemMax} characters.`);
        return undefined;
      }

      items.push(item.trim());
    }

    const unique = [...new Set(items)];

    if (unique.length < min || unique.length > max) {
      this.fail(field, `must contain between ${min} and ${max} items.`);
      return undefined;
    }

    return this._set(field, unique);
  }

  // A list of objects. readItem(itemValidator, index) reads
  // the fields of one item. Error messages get the prefix
  // "field[index]." so the user knows which item failed.
  objectArray(field, readItem, { required = false, min = 0, max = 100 } = {}) {
    const { skip, raw } = this._read(field, { required });
    if (skip) return undefined;

    if (!Array.isArray(raw)) {
      this.fail(field, "must be a list.");
      return undefined;
    }

    if (raw.length < min || raw.length > max) {
      this.fail(field, `must contain between ${min} and ${max} items.`);
      return undefined;
    }

    const items = [];

    raw.forEach((item, index) => {
      if (!isPlainObject(item)) {
        this.fail(`${field}[${index}]`, "must be an object.");
        return;
      }

      const sub = new Validator(item, `${this.prefix}${field}[${index}].`);
      readItem(sub, index);
      this.errors.push(...sub.errors);
      items.push(sub.out);
    });

    return this._set(field, items);
  }

  // ---------------------------------------------------
  // FINISH
  // ---------------------------------------------------

  done() {
    if (this.errors.length > 0) {
      throw new AppError(
        this.errors.join(" "),
        400,
        "VALIDATION_ERROR"
      );
    }

    return this.out;
  }
}

// =====================================================
// EXPRESS MIDDLEWARE FACTORY
// =====================================================
// router.post("/", protect, validate(createAssessmentSchema), handler)
//
// source = "body" | "query" | "params"
// Cleaned data is saved in req.validated[source].
// For "body", req.body is also replaced by the cleaned
// data, so controllers can keep using req.body.
// (Express 5 does not allow replacing req.query, so
//  read req.validated.query instead.)
// =====================================================

const removeFilesQuietly = (files) => {
  const list = Array.isArray(files)
    ? files
    : Object.values(files || {}).flat();

  for (const file of list) {
    if (file && file.path) {
      fs.promises.unlink(file.path).catch(() => {});
    }
  }
};

const validate = (schema, source = "body") => {
  return (req, res, next) => {
    try {
      const cleaned = schema(req[source] || {}, req);

      req.validated = { ...(req.validated || {}), [source]: cleaned };

      if (source === "body") {
        req.body = cleaned;
      }

      return next();
    } catch (error) {
      // Uploaded files are useless when validation fails.
      if (req.files) {
        removeFilesQuietly(req.files);
      }

      return next(error);
    }
  };
};

// router.get("/:id", protect, validateParams("id"), handler)
const validateParams = (...names) =>
  validate((params) => {
    const v = new Validator(params);

    names.forEach((name) => v.uuid(name, { required: true }));

    return v.done();
  }, "params");

module.exports = {
  Validator,
  UUID_REGEX,
  isPlainObject,
  validate,
  validateParams,
};