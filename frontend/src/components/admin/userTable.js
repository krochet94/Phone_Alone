// Search, role filter and sort rules for the admin All Users table. Pure, so the
// page stays about layout and the rules are tested on their own.
const time = (v) => {
  const t = v ? new Date(v).getTime() : NaN;
  return Number.isNaN(t) ? 0 : t;
};
const byName = (a, b) => String(a.name || "").localeCompare(String(b.name || ""));

export const ROLES = [
  { value: "", label: "All roles" },
  { value: "admin", label: "Admins" },
  { value: "user", label: "Shoppers" },
];

export const SORTS = [
  { value: "newest", label: "Newest first", compare: (a, b) => time(b.createdAt) - time(a.createdAt) },
  { value: "name", label: "Name (A–Z)", compare: byName },
];

export const DEFAULT_FILTERS = { query: "", role: "", sort: "newest" };

export const isAdminUser = (user) => user && user.role === "admin";

// Label + CSS tone for the role chip; the shared demo accounts say so.
export function roleBadge(user = {}) {
  if (user.demoAdmin) return { label: "Demo admin", tone: "demo" };
  if (user.demo) return { label: "Demo shopper", tone: "demo" };
  return isAdminUser(user) ? { label: "Admin", tone: "admin" } : { label: "Shopper", tone: "user" };
}

export function filterUsers(users = [], { query = "", role = "", sort = "newest" } = {}) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const compare = (SORTS.find((s) => s.value === sort) || SORTS[0]).compare;
  return users
    .filter((u) => !role || (role === "admin") === Boolean(isAdminUser(u)))
    .filter((u) => {
      const text = `${u.name || ""} ${u.email || ""} ${u._id}`.toLowerCase();
      return words.every((w) => text.includes(w));
    })
    .sort((a, b) => compare(a, b) || byName(a, b));
}
