// Only same-site paths: "/shipping" or the legacy "shipping"; never "//evil.com".
export function safeRedirect(search) {
  const raw = new URLSearchParams(search).get("redirect");
  if (!raw) return "/";
  const path = raw.startsWith("/") ? raw : `/${raw}`;
  return path.startsWith("//") || path.includes("\\") ? "/" : path;
}
