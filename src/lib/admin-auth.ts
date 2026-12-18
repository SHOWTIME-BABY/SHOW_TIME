// The admin password check (any username, password = ADMIN_PASSWORD), shared by src/proxy.ts and
// the admin pages themselves, so a path the proxy skips (one with a dot, say) is still closed.
// Runs on the edge too: no Node APIs.

/** Compares in time that doesn't depend on where the strings first differ. */
function sameText(a: string, b: string) {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

/**
 * "open" without ADMIN_PASSWORD outside production (local work), "closed" without it in
 * production, else whether the Basic auth header carries the password.
 */
export function adminAccess(authorization: string | null): "open" | "closed" | "allowed" | "denied" {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return process.env.NODE_ENV !== "production" ? "open" : "closed";
  const header = authorization ?? "";
  if (!header.startsWith("Basic ")) return "denied";
  let decoded = "";
  try {
    decoded = atob(header.slice(6));
  } catch {
    return "denied";
  }
  return sameText(decoded.slice(decoded.indexOf(":") + 1), password) ? "allowed" : "denied";
}
