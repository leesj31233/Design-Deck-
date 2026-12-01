import { createHmac } from "node:crypto";
export { BLOB_PREFIX, isBlobPath } from "./config";

/**
 * PAPERFLOW's PDFs in a private Vercel Blob store, server only. The store's read-write token comes from the
 * environment (BLOB_READ_WRITE_TOKEN, set by Vercel when the store is connected to the project); nothing secret
 * is in the code. The browser never sees the token: it gets a presigned URL for one file and one operation
 * (the same scheme @vercel/blob's issueSignedToken + presign use: a short-lived delegation from the API,
 * then an HMAC over the request's canonical form).
 */
const API = "https://vercel.com/api/blob";
const token = () => process.env.BLOB_READ_WRITE_TOKEN ?? "";
/** vercel_blob_rw_<storeId>_<secret> */
const storeId = () => token().split("_")[3] ?? "";
/** NAYSOR News' deployment carries its own (public) store; PDFs never go there. */
export const blobPdfEnabled = () => Boolean(storeId()) && process.env.NAYSOR_NEWS_ONLY !== "1";
export const blobKey = (userId: string, documentId: string) => `papers/${userId}/${documentId}.pdf`;
const headers = (extra: Record<string, string> = {}) => ({ authorization: `Bearer ${token()}`, "x-api-version": "12", "x-vercel-blob-store-id": storeId(), ...extra });

type Operation = "get" | "put" | "delete";
type Delegation = { clientSigningToken: string; delegationToken: string };

async function delegation(pathname: string, operation: Operation, validUntil: number, maximumSizeInBytes?: number): Promise<Delegation> {
  const body: Record<string, unknown> = { pathname, operations: [operation], validUntil };
  if (operation === "put") Object.assign(body, { maximumSizeInBytes, allowedContentTypes: ["application/pdf"] });
  const response = await fetch(`${API}/signed-token`, { method: "POST", headers: headers({ "content-type": "application/json" }), body: JSON.stringify(body), cache: "no-store" });
  if (!response.ok) throw new Error(`blob signed-token ${response.status}`);
  return await response.json() as Delegation;
}

const base64Url = (buffer: Buffer) => buffer.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
/** The signed form: one "key=value" line per signed field, sorted by their UTF-8 bytes. */
export function canonical(pathname: string, entries: [string, string][], operation: Operation) {
  const lines = [`operation=${operation}`, `pathname=${pathname}`, ...entries.filter(([, value]) => value).map(([key, value]) => `${key}=${value}`)];
  return lines.sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b))).join("\n");
}

/**
 * The browser sends these with a presigned PUT. Random suffix and overwrite travel in the signed query instead:
 * the Blob API's CORS policy refuses those two headers from a browser.
 */
export const PUT_HEADERS = { "x-api-version": "12", "x-vercel-blob-access": "private", "x-content-type": "application/pdf" };

/** A presigned URL for one PDF: GET reads it from the private store, PUT writes it (as a PDF, up to `maxBytes`). */
export async function blobPresign(operation: "get" | "put", pathname: string, seconds = 600, maxBytes = 52_428_800) {
  const until = Date.now() + seconds * 1000;
  const signed = await delegation(pathname, operation, until, maxBytes);
  const entries: [string, string][] = operation === "put" ? [
    ["vercel-blob-allowed-content-types", "application/pdf"],
    ["vercel-blob-maximum-size-in-bytes", String(maxBytes)],
    ["vercel-blob-add-random-suffix", "false"],
    ["vercel-blob-allow-overwrite", "true"]
  ] : [];
  const signature = base64Url(createHmac("sha256", signed.clientSigningToken).update(canonical(pathname, entries, operation)).digest());
  const url = new URL(operation === "get" ? `https://${storeId()}.private.blob.vercel-storage.com/${pathname}` : `${API}/?${new URLSearchParams({ pathname })}`);
  for (const [key, value] of entries) url.searchParams.set(key, value);
  url.searchParams.set("vercel-blob-delegation", signed.delegationToken);
  url.searchParams.set("vercel-blob-signature", signature);
  return url.toString();
}

export async function blobDelete(pathname: string) {
  const response = await fetch(`${API}/delete`, { method: "POST", headers: headers({ "content-type": "application/json" }), body: JSON.stringify({ urls: [`https://${storeId()}.private.blob.vercel-storage.com/${pathname}`] }) });
  return response.ok || response.status === 404;
}
