import { createVerify, generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import { serviceAccountToken } from "./serviceAccount.mjs";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const key = {
  client_email: "robot@example.iam.gserviceaccount.com",
  private_key: privateKey.export({ type: "pkcs8", format: "pem" }),
  token_uri: "https://oauth2.googleapis.com/token",
};
const decode = (part) => JSON.parse(Buffer.from(part, "base64url").toString());

describe("serviceAccountToken", () => {
  it("posts a signed JWT and returns the access token", async () => {
    let sent;
    const fetchImpl = async (url, init) => {
      sent = { url, init };
      return new Response(JSON.stringify({ access_token: "tok" }), { status: 200 });
    };
    const token = await serviceAccountToken(key, { fetchImpl, now: 1_700_000_000_000 });
    expect(token).toBe("tok");
    expect(sent.url).toBe(key.token_uri);
    expect(sent.init.body.get("grant_type")).toBe("urn:ietf:params:oauth:grant-type:jwt-bearer");

    const [header, claims, signature] = sent.init.body.get("assertion").split(".");
    expect(decode(header)).toEqual({ alg: "RS256", typ: "JWT" });
    expect(decode(claims)).toEqual({
      iss: key.client_email,
      scope: "https://www.googleapis.com/auth/webmasters.readonly",
      aud: key.token_uri,
      iat: 1_700_000_000,
      exp: 1_700_003_600,
    });
    const ok = createVerify("RSA-SHA256").update(`${header}.${claims}`).verify(publicKey, signature, "base64url");
    expect(ok).toBe(true);
  });

  it("accepts the key as a JSON string", async () => {
    const fetchImpl = async () => new Response(JSON.stringify({ access_token: "tok" }), { status: 200 });
    expect(await serviceAccountToken(JSON.stringify(key), { fetchImpl })).toBe("tok");
  });

  it("throws with Google's error when the exchange is refused", async () => {
    const fetchImpl = async () => new Response(JSON.stringify({ error: "invalid_grant" }), { status: 400 });
    await expect(serviceAccountToken(key, { fetchImpl })).rejects.toThrow("Google service account: HTTP 400 invalid_grant");
  });

  it("throws a clear error for a key file that is not a service account", async () => {
    await expect(serviceAccountToken({ installed: {} })).rejects.toThrow("not a service account key");
  });
});
