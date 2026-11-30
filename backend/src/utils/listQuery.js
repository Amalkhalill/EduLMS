// =====================================================
// LIST QUERY HELPERS (pagination + search)
// =====================================================
// page ya limit na ho to purani tarah plain array wapas aata hai.
// =====================================================

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const toPositiveInt = (value, fallback) => {
  const number = Number.parseInt(value, 10);

  return Number.isInteger(number) && number > 0 ? number : fallback;
};

const parseListQuery = (query = {}) => {
  const paginate = query.page !== undefined || query.limit !== undefined;
  const page = toPositiveInt(query.page, 1);
  const limit = Math.min(toPositiveInt(query.limit, DEFAULT_LIMIT), MAX_LIMIT);

  const search =
    typeof query.search === "string" ? query.search.trim().slice(0, 100) : "";

  return { paginate, page, limit, offset: (page - 1) * limit, search };
};

const escapeLike = (value) => value.replace(/[\\%_]/g, "\\$&");

const buildPagination = (page, limit, total) => ({
  page,
  limit,
  total,
  totalPages: Math.max(1, Math.ceil(total / limit)),
});

const pickEnum = (value, allowed) =>
  allowed.includes(value) ? value : undefined;

const pickUuid = (value) =>
  typeof value === "string" && UUID_REGEX.test(value) ? value : undefined;

// Controller helper: array ya {items, pagination, summary} dono bhej deta hai
const sendList = (res, result) => {
  if (Array.isArray(result)) {
    return res.status(200).json({ success: true, data: result });
  }

  return res.status(200).json({
    success: true,
    data: result.items,
    pagination: result.pagination,
    ...(result.summary ? { summary: result.summary } : {}),
  });
};

module.exports = {
  parseListQuery,
  escapeLike,
  buildPagination,
  pickEnum,
  pickUuid,
  sendList,
};