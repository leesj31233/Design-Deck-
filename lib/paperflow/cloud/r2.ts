import { createHash, createHmac } from "node:crypto";
export { R2_PREFIX, isR2Path } from "./config";

/**
 * PAPERFLOW's PDFs in Cloudflare R2 (S3-compatible), server only. Keys come from the environment
 * (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET); nothing secret is in the code.
 * The browser never sees a key: it gets short-lived presigned URLs (AWS Signature V4, query form) for one object.
 */
const env = () => ({ account: process.env.R2_ACCOUNT_ID ?? "", id: process.env.R2_ACCESS_KEY_ID ?? "", secret: process.env.R2_SECRET_ACCESS_KEY ?? "", bucket: process.env.R2_BUCKET ?? "" });
export const r2Enabled = () => { const e = env(); return Boolean(e.account && e.id && e.secret && e.bucket); };
export const r2Key = (userId: string, documentId: string) => `${userId}/${documentId}.pdf`;

const encode = (value: string) => encodeURIComponent(value).replace(/[!'()*]/g, char => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
const hmac = (key: Buffer | string, data: string) => createHmac("sha256", key).update(data).digest();

/** A presigned URL for one object: GET to read, PUT to write, DELETE to remove. */
export function presign(method: "GET" | "PUT" | "DELETE", key: string, expires = 600, now = new Date()) {
  const { account, id, secret, bucket } = env();
  const host = `${account}.r2.cloudflarestorage.com`, region = "auto", service = "s3";
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""), day = stamp.slice(0, 8);
  const scope = `${day}/${region}/${service}/aws4_request`;
  const path = `/${encode(bucket)}/${key.split("/").map(encode).join("/")}`;
  const query: Record<string, string> = { "X-Amz-Algorithm": "AWS4-HMAC-SHA256", "X-Amz-Credential": `${id}/${scope}`, "X-Amz-Date": stamp, "X-Amz-Expires": String(expires), "X-Amz-SignedHeaders": "host" };
  const canonicalQuery = Object.keys(query).sort().map(name => `${encode(name)}=${encode(query[name])}`).join("&");
  const request = [method, path, canonicalQuery, `host:${host}\n`, "host", "UNSIGNED-PAYLOAD"].join("\n");
  const toSign = ["AWS4-HMAC-SHA256", stamp, scope, createHash("sha256").update(request).digest("hex")].join("\n");
  const signingKey = hmac(hmac(hmac(hmac(`AWS4${secret}`, day), region), service), "aws4_request");
  return `https://${host}${path}?${canonicalQuery}&X-Amz-Signature=${createHmac("sha256", signingKey).update(toSign).digest("hex")}`;
}

export async function r2Delete(key: string) {
  const response = await fetch(presign("DELETE", key, 60), { method: "DELETE" });
  return response.ok || response.status === 404;
}
