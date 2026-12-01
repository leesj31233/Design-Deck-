import { PaperFonts } from "@/components/paperflow/shell/paper-fonts";
import { guideSansKr, handKr, paperSerifKr } from "../(paperflow)/fonts";
import "@/components/paperflow/paperflow.css";
import { NEWS_DESCRIPTION, NEWS_TITLE } from "@/components/paperflow/news/meta";

const SNAPSHOT = process.env.NEXT_PUBLIC_SUPABASE_URL ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/naysor-news` : "";
/**
 * Starts the download before React and the reader's code arrive: the manifest, and when this device does not
 * hold its version yet, every part at once. The page picks the promises up (window.__naysorFeed).
 */
// The copy deployed with the site itself (/news-data) comes first; the storage bucket is the second source.
const SOURCES = ["/news-data", ...(SNAPSHOT ? [SNAPSHOT] : [])];
// NAYSOR News' own store (Vercel Blob): the daily delta laid over the deployed copy. Only the store's public address
// is derived here; the token stays on the server.
// Only on the News deployment: elsewhere (PAPERFLOW) the connected store is the private PDF store.
const BLOB_STORE = process.env.NAYSOR_NEWS_ONLY === "1" ? (process.env.BLOB_READ_WRITE_TOKEN ?? "").split("_")[3] ?? "" : "";
const DELTA = BLOB_STORE ? `https://${BLOB_STORE.toLowerCase()}.public.blob.vercel-storage.com/delta/manifest.json` : "";
const EARLY = `(function(){try{var s=${JSON.stringify(SOURCES)},d=${JSON.stringify(DELTA)},v=null,t=Math.floor(Date.now()/6e4);try{v=(localStorage.getItem("naysor-news-version")||"").split("+")[0]}catch(e){}window.__naysorDelta=d?fetch(d+"?t="+t).then(function(r){return r.ok?r.json():null}).then(function(m){return m&&m.url?fetch(m.url).then(function(r){return r.ok?r.json():null}):null}).catch(function(){return null}):Promise.resolve(null);var get=function(i){return i>=s.length?Promise.resolve(null):fetch(s[i]+"/manifest.json?t="+t).then(function(r){return r.ok?r.json():null},function(){return null}).then(function(m){return m&&m.parts?m:get(i+1)})};window.__naysorFeed=get(0).then(function(m){if(!m)return null;return{manifest:m,parts:m.version===v?null:m.parts.map(function(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})})}}).catch(function(){return null})}catch(e){}})();`;

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const };
export const metadata = {
  title: NEWS_TITLE,
  description: NEWS_DESCRIPTION,
  icons: { icon: "/naysor/naysor-mark.png" }
};

/** NAYSOR News: the Intelligence tab as its own public site (no account, no library). */
export default function NewsLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${paperSerifKr.variable} ${handKr.variable} ${guideSansKr.variable}`} style={{ display: "contents" }}>{SNAPSHOT && <link rel="preconnect" href={new URL(SNAPSHOT).origin} crossOrigin=""/>}<script dangerouslySetInnerHTML={{ __html: EARLY }}/><PaperFonts family={paperSerifKr.style.fontFamily}/><style>{`:root{--font-paper-serif-kr:${paperSerifKr.style.fontFamily};--font-guide-sans:${guideSansKr.style.fontFamily};--font-hand-kr:${handKr.style.fontFamily}}`}</style>{children}</div>;
}
