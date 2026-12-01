/** NAYSOR News' own deployment (where the News store lives). */
export const NEWS_ORIGIN = "https://naysor-news.vercel.app";

/**
 * On any other deployment (PAPERFLOW), the /api/news routes hand the call on to NAYSOR News unchanged, token
 * included. The research routine's network secret is attached to PAPERFLOW's address, so it keeps working
 * whichever of the two addresses it calls. Null on the News deployment itself: the route serves the call.
 */
export async function forwardToNews(request: Request): Promise<Response | null> {
  if (process.env.NAYSOR_NEWS_ONLY === "1") return null;
  const url = new URL(request.url);
  const init: RequestInit = { method: request.method, headers: { authorization: request.headers.get("authorization") ?? "", "content-type": request.headers.get("content-type") ?? "application/json" }, cache: "no-store" };
  if (request.method !== "GET" && request.method !== "HEAD") init.body = await request.text();
  const response = await fetch(`${NEWS_ORIGIN}${url.pathname}${url.search}`, init);
  return new Response(await response.text(), { status: response.status, headers: { "content-type": response.headers.get("content-type") ?? "application/json" } });
}
