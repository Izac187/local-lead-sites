// Password check for the private report page. Runs in middleware (Edge runtime), so it
// uses atob and a hand-written constant-time compare instead of node:crypto.

function sameText(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1));
  return diff === 0;
}

/** True only when a password is configured and the Basic auth header carries exactly it. Any user name is accepted. */
export function passwordMatches(expected: string | undefined, header: string | null): boolean {
  if (!expected || !header?.startsWith("Basic ")) return false;
  let decoded: string;
  try {
    decoded = atob(header.slice(6));
  } catch {
    return false;
  }
  const colon = decoded.indexOf(":");
  if (colon < 0) return false;
  return sameText(decoded.slice(colon + 1), expected);
}
