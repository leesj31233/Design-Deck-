"use client";
// The visitor's device keeps its own store, apart from any PAPERFLOW library on the same address. Chosen
// before anything opens the database (this module loads before the view does).
import { selectDatabase } from "@/lib/paperflow/persistence/indexeddb";
selectDatabase("naysor-news-v1");

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { LogIn, Moon, Sun } from "lucide-react";
import { PaperflowContext, type PaperflowContextValue } from "../shell/paperflow-context";
import { NotificationStack } from "../shell/notification-stack";
import { ConfirmHost } from "../shell/confirm-host";
import { notifyText } from "@/lib/paperflow/notifications";
import { intelRepository, reportProgress, setRemoteCovers } from "@/lib/paperflow/intel/repository";
import type { IntelBrief, IntelItem } from "@/lib/paperflow/intel/types";
import "./news.css";
import { NEWS_DESCRIPTION, NEWS_TITLE } from "./meta";
import { DeviceEnglish } from "./device-english";
import { prepare } from "@/lib/paperflow/i18n/device-translate";
import { LangProvider, useLang } from "@/lib/paperflow/i18n/context";
import type { Lang } from "@/lib/paperflow/i18n";

const IntelView = dynamic(() => import("../intel/intel-view").then(module => module.IntelView), { ssr: false, loading: () => <Opening/> });
function Opening() {
  const { t } = useLang();
  return <div className="pf-empty" role="status">{t("NAYSOR News를 여는 중…")}</div>;
}
/** Where a reader with an account translates and marks a PDF. */
const PAPERFLOW = "https://temporary-speedy-thunder-fmo0cqz.vercel.app";
/** The ready-made copy of the list (a public storage bucket on the CDN), and what this device last took from it. */
const cloudUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SNAPSHOT = cloudUrl ? `${cloudUrl}/storage/v1/object/public/naysor-news` : "";
const VERSION_KEY = "naysor-news-version", COVERS_KEY = "naysor-news-covers";

/**
 * NAYSOR News: the research programme's intelligence for anyone, without an account. The list comes from
 * the site (facts only; NAYSOR's own judgement is left out on the server) and is kept on the device, so the
 * next visit opens at once and refreshes behind it. Visitors can star, hide and mark briefings; those stay in
 * their own browser. PDFs open in PAPERFLOW, where an account translates and marks them.
 */
export function NewsSite() {
  // The reader picks Korean or English at the top right; the choice stays on this device.
  return <LangProvider storageKey="naysor-news-lang"><NewsPage/></LangProvider>;
}

/**
 * KR | EN: the interface, and every item and briefing — in the English the research routine wrote, or else
 * translated on this device by the browser (the click also lets the browser download its model).
 */
function LangSwitch() {
  const { lang, setLang, t } = useLang();
  return <div className="pf-news-lang" role="group" aria-label={t("언어")}>
    {([["ko", "KR", "한국어"], ["en", "EN", "English"]] as [Lang, string, string][]).map(([value, short, name]) => <button key={value} type="button" lang={value} aria-pressed={lang === value} title={name} aria-label={name} onClick={() => { setLang(value); if (value === "en") void prepare(); }}>{short}</button>)}
  </div>;
}

function NewsPage() {
  const { t, lang } = useLang();
  // The download below runs once; its messages are shown in the language chosen by then.
  const tRef = useRef(t); tRef.current = t;
  // The tab title and description follow the language (the server sends the Korean ones).
  useEffect(() => {
    const title = t(NEWS_TITLE), description = t(NEWS_DESCRIPTION);
    const apply = () => {
      if (document.title !== title) document.title = title;
      const meta = document.querySelector('meta[name="description"]');
      if (meta && meta.getAttribute("content") !== description) meta.setAttribute("content", description);
    };
    apply();
    // Next.js writes its own (Korean) <title> back when it re-renders the head; put ours back each time.
    const watch = new MutationObserver(apply);
    watch.observe(document.head, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["content"] });
    return () => watch.disconnect();
  }, [t]);
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  const [loading, setLoading] = useState(true), [dark, setDark] = useState(false);
  useEffect(() => {
    let saved: string | null = null; try { saved = localStorage.getItem("paperflow-theme"); } catch { /* the system theme still applies */ }
    const isDark = saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    setDark(isDark); document.documentElement.dataset.pfTheme = isDark ? "dark" : "light";
  }, []);
  const toggleTheme = useCallback(() => setDark(current => { const next = !current; document.documentElement.dataset.pfTheme = next ? "dark" : "light"; try { localStorage.setItem("paperflow-theme", next ? "dark" : "light"); } catch { /* this visit only */ } return next; }), []);
  useEffect(() => {
    let alive = true;
    (async () => {
      type Part = { items: IntelItem[]; briefs: IntelBrief[]; covers: Record<string, string>; parts?: number };
      type Manifest = { version: string; total: number; parts: string[] };
      const read = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
      const write = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* the next visit downloads again */ } };
      const held = (await intelRepository.list()).length;
      try { const covers = read(COVERS_KEY); if (covers) setRemoteCovers(JSON.parse(covers)); } catch { /* covers come with the next download */ }
      if (held) setLoading(false);
      try {
        // The site keeps a ready-made copy on the CDN; the device downloads it only when it has changed.
        // The page's first script has usually started it already (window.__naysorFeed); otherwise start it now.
        const early = await ((window as unknown as { __naysorFeed?: Promise<{ manifest: Manifest; parts: Promise<Part>[] | null } | null> }).__naysorFeed ?? Promise.resolve(null));
        let manifest: Manifest | null = early?.manifest ?? null;
        // The copy deployed with the site first, then the storage bucket.
        for (const source of ["/news-data", ...(SNAPSHOT ? [SNAPSHOT] : [])]) {
          if (manifest) break;
          try { const response = await fetch(`${source}/manifest.json?t=${Math.floor(Date.now() / 60_000)}`); if (response.ok) { const body = await response.json() as Manifest; if (body?.parts) manifest = body; } } catch { /* the next source */ }
        }
        // What arrived after the copy was built (daily briefings), from the site's own store; laid over the copy.
        type Delta = { base: string; version: string; items: IntelItem[]; briefs: IntelBrief[]; covers: Record<string, string> };
        const delta = await ((window as unknown as { __naysorDelta?: Promise<Delta | null> }).__naysorDelta ?? Promise.resolve(null)).catch(() => null);
        const layer = delta && manifest && delta.base === manifest.version ? delta : null;
        const key = manifest ? `${manifest.version}${layer ? `+${layer.version}` : ""}` : null;
        if (key && held && read(VERSION_KEY) === key) return;
        // Korean keys: the progress bar shows them in the reader's language.
        const label = held ? "일일 업데이트 및 기존 뉴스 반영 중" : "NAYSOR News 전체 자료를 받는 중";
        let received = 0;
        const progress = (total: number) => reportProgress({ label, done: received, total });
        let all: Part[];
        if (manifest) {
          progress(manifest.total);
          const started = early?.manifest.version === manifest.version ? early.parts : null;
          all = await Promise.all(manifest.parts.map(async (url, index) => { const part = started?.[index] ? await started[index] : await fetch(url).then(response => { if (!response.ok) throw new Error(String(response.status)); return response.json() as Promise<Part>; }); received += part.items.length; progress(manifest!.total); return part; }));
        } else {
          // No copy yet: the server assembles the list in parts; the first says how many there are.
          const get = async (part: number) => { const response = await fetch(`/api/public/intel?part=${part}`); if (!response.ok) throw new Error(String(response.status)); const body = await response.json() as Part & { total?: number }; received += body.items.length; progress(body.total ?? received); return body; };
          const first = await get(0);
          all = [first, ...await Promise.all(Array.from({ length: Math.max(0, (first.parts ?? 1) - 1) }, (_, index) => get(index + 1)))];
        }
        const covers = Object.assign({}, ...all.map(part => part.covers ?? {}), layer?.covers ?? {});
        setRemoteCovers(covers); write(COVERS_KEY, JSON.stringify(covers));
        reportProgress({ label: "기기에 반영하는 중", done: received, total: received });
        const items = new Map(all.flatMap(part => part.items ?? []).map(item => [item.id, item])), briefs = new Map((all[0]?.briefs ?? []).map(brief => [brief.id, brief]));
        for (const item of layer?.items ?? []) items.set(item.id, item);
        for (const brief of layer?.briefs ?? []) briefs.set(brief.id, brief);
        await intelRepository.replaceFeed([...items.values()], [...briefs.values()]);
        if (key) write(VERSION_KEY, key);
      } catch { if (alive) notifyText(tRef.current("새 자료를 불러오지 못했습니다. 이 기기에 저장된 자료를 보여 줍니다.")); }
      finally { reportProgress(null); if (alive) setLoading(false); }
    })();
    return () => { alive = false; };
  }, []);
  const context = useMemo<PaperflowContextValue>(() => ({
    openImport: () => undefined, importFiles: async () => undefined, importing: false, openCommand: () => undefined,
    toggleTheme, dark, notify: notifyText, registerReader: () => undefined
  }), [toggleTheme, dark]);

  return <QueryClientProvider client={client}><MotionConfig reducedMotion="user"><PaperflowContext.Provider value={context}>
    <div className="paperflow pf-news" lang={lang}>
      <header className="pf-news-bar">
        <a href="/" className="pf-news-brand" aria-label={t("NAYSOR News 처음으로")}>
          <img src={dark ? "/naysor/naysor-logo-light.png" : "/naysor/naysor-logo.png"} alt="NAYSOR" width={132} height={25}/>
          <span>News</span>
        </a>
        <p>{t("팜 잔재 펠릿·바이오차 · 저품위탄 고품위화 · 캐슈넛 부산물")}</p>
        <nav>
          <LangSwitch/>
          <button type="button" onClick={toggleTheme} aria-label={dark ? t("밝은 화면") : t("어두운 화면")}>{dark ? <Sun size={16}/> : <Moon size={16}/>}</button>
          <a href={`${PAPERFLOW}/login`} title={t("PAPERFLOW 계정으로 PDF를 번역하고 마킹·메모합니다")}><LogIn size={15}/>{t("PAPERFLOW 로그인")}</a>
        </nav>
      </header>
      <DeviceEnglish/>
      <main className="pf-news-main">
        <IntelView docs={[]} site={{ loading, paperflow: PAPERFLOW }}/>
      </main>
      <footer className="pf-news-foot">{t("자료마다 출처와 확인 수준(공식·보도·추정)을 표시합니다. 형광펜·메모·핵심 표시는 이 브라우저에만 저장됩니다.")}</footer>
    </div>
    <NotificationStack/>
    <ConfirmHost/>
  </PaperflowContext.Provider></MotionConfig></QueryClientProvider>;
}
