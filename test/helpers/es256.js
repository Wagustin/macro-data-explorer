import crypto from "node:crypto";
import { setStaticVerifyKeyForTests } from "../../api/_lib/session.js";

const b64url = (input) => Buffer.from(input).toString("base64url");

/**
 * Generates an ECDSA P-256 key pair, installs its public key as the static verify key
 * and returns a signer: `await sign(claims)` yields a real ES256 JWT (no kid in the header).
 * Missing iss/aud are filled with the Supabase issuer and the "authenticated" audience.
 */
export async function es256Signer() {
  const { publicKey, privateKey } = await crypto.webcrypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["sign", "verify"],
  );
  setStaticVerifyKeyForTests(publicKey);

  return async (claims) => {
    const base = (process.env.SUPABASE_URL || "https://hhutoitkkomfzkmakwts.supabase.co").replace(/\/+$/, "");
    const full = {
      ...claims,
      ...(Object.hasOwn(claims, "iss") ? {} : { iss: `${base}/auth/v1` }),
      ...(Object.hasOwn(claims, "aud") ? {} : { aud: "authenticated" }),
    };
    const signingInput = `${b64url(JSON.stringify({ alg: "ES256", typ: "JWT" }))}.${b64url(JSON.stringify(full))}`;
    const sig = await crypto.webcrypto.subtle.sign(
      { name: "ECDSA", hash: "SHA-256" },
      privateKey,
      new TextEncoder().encode(signingInput),
    );
    return `${signingInput}.${Buffer.from(sig).toString("base64url")}`;
  };
}
