// Google access with a service account: a robot user added to each Search Console
// property. Unlike the connector's OAuth login it never expires. No dependency: the
// JWT is signed with node:crypto.
import { createSign } from "node:crypto";

const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");

/** Exchanges a service-account key (object or JSON text) for a one-hour access token. */
export async function serviceAccountToken(key, { fetchImpl = fetch, now = Date.now(), scope = SCOPE } = {}) {
  const { client_email, private_key, token_uri } = typeof key === "string" ? JSON.parse(key) : key;
  if (!client_email || !private_key || !token_uri) throw new Error("Google key is not a service account key");
  const iat = Math.floor(now / 1000);
  const unsigned = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({ iss: client_email, scope, aud: token_uri, iat, exp: iat + 3600 })}`;
  const assertion = `${unsigned}.${createSign("RSA-SHA256").update(unsigned).sign(private_key, "base64url")}`;
  const res = await fetchImpl(token_uri, {
    method: "POST",
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
    signal: AbortSignal.timeout(15_000),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || !body.access_token) throw new Error(`Google service account: HTTP ${res.status} ${body.error ?? ""}`.trim());
  return body.access_token;
}
