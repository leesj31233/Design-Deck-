"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { lowMemoryDevice } from "@/lib/paperflow/device";
import { NotificationStack } from "./notification-stack";
import { ConfirmHost } from "./confirm-host";
import { notifyText, useNotices } from "@/lib/paperflow/notifications";
import { useRouter, usePathname } from "next/navigation";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { CommandMenu, type CommandItemDef } from "@/components/ui/command-menu";
import { PaperflowContext, type ImportOptions, type ReaderCommands } from "./paperflow-context";
import { useShortcuts } from "@/lib/paperflow/state/use-shortcuts";
import { readableError } from "@/lib/paperflow/errors";
import { useReaderStore } from "@/lib/paperflow/state/reader-store";
import { initCloud } from "@/lib/paperflow/cloud/sync";
export function PaperflowProvider({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 30_000 } } }));
  return <QueryClientProvider client={client}><MotionConfig reducedMotion="user"><AppControls client={client}>{children}</AppControls></MotionConfig></QueryClientProvider>;
}

function AppControls({ children, client }: { children: React.ReactNode; client: QueryClient }) {
  const router = useRouter(), pathname = usePathname();
  const input = useRef<HTMLInputElement>(null), returnFocus = useRef<HTMLElement | null>(null), busy = useRef(false);
  const [open, setOpen] = useState(false), [dark, setDark] = useState(false), [importing, setImporting] = useState(false);
  const [commands, setCommands] = useState<ReaderCommands | null>(null);
  // Messages go to the top-right notification stack (plain ones replace each other).
  const notify = useCallback((text: string) => notifyText(text), []);
  const setMessage = notify;


  // A low-memory device gets the lite look: no glass blur, lighter shadows (both cost GPU memory every frame).
  useEffect(() => { if (lowMemoryDevice()) document.documentElement.dataset.pfLite = "true"; }, []);
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const sync = () => { let saved: string | null = null; try { saved = localStorage.getItem("paperflow-theme"); } catch { /* OS preference still works. */ } const isDark = saved ? saved === "dark" : media.matches; setDark(isDark); document.documentElement.dataset.pfTheme = isDark ? "dark" : "light"; };
    sync(); media.addEventListener("change", sync); return () => { media.removeEventListener("change", sync); delete document.documentElement.dataset.pfTheme; };
  }, []);
  // The account session (if cloud is configured) and a library refresh after every sync.
  useEffect(() => {
    initCloud();
    const refresh = () => void client.invalidateQueries();
    window.addEventListener("paperflow:library-synced", refresh);
    return () => window.removeEventListener("paperflow:library-synced", refresh);
  }, [client]);
  const toggleTheme = useCallback(() => setDark(current => { const next = !current; document.documentElement.dataset.pfTheme = next ? "dark" : "light"; try { localStorage.setItem("paperflow-theme", next ? "dark" : "light"); } catch { notify("테마 설정을 저장하지 못했습니다."); } return next; }), [notify]);
  const openCommand = useCallback(() => { returnFocus.current = document.activeElement as HTMLElement; setOpen(true); }, []);
  const changeOpen = (value: boolean) => { setOpen(value); if (!value) setTimeout(() => returnFocus.current?.focus(), 0); };
  const openImport = useCallback(() => input.current?.click(), []);
  const importFiles = useCallback(async (picked: File[], options?: ImportOptions) => {
    const files = picked.filter(file => file.type === "application/pdf" || /.pdf$/i.test(file.name));
    if (picked.length && !files.length) { setMessage("PDF 파일만 가져올 수 있습니다."); return; }
    if (busy.current || !files.length) return;
    const filing = options && "archiveFolder" in options;
    busy.current = true; setImporting(true); setMessage("PDF를 확인하고 기기에 저장하는 중…");
    let firstId: string | undefined; const errors: string[] = [];
    try {
      const { importDocument } = await import("@/lib/paperflow/pdf/import-document");
      let saved = 0;
      for (const file of files) {
        try {
          const doc = await importDocument(file); firstId ??= doc.id; saved++;
          if (filing) { const { documentRepository } = await import("@/lib/paperflow/persistence/document-repository"); await documentRepository.updateDocument(doc.id, { archived: true, archiveFolder: options!.archiveFolder ?? null }); }
        } catch (error) { errors.push(`${file.name}: ${readableError(error)}`); }
      }
      await client.invalidateQueries({ queryKey: ["documents"] });
      const where = filing ? (options!.archiveFolder ? `"${options!.archiveFolder.name}" 폴더에 ` : "아카이브에 ") : "";
      setMessage(errors.length ? errors.join(" · ") : `${where}${saved}개 PDF 저장 완료. 원본은 그대로 보존됩니다.`);
      // Dropped into a folder: stay with the folder. Otherwise open the first paper.
      if (firstId && !filing) router.push(`/reader/${firstId}`);
    } catch (error) { setMessage(readableError(error)); }
    finally { busy.current = false; setImporting(false); if (input.current) input.current.value = ""; }
  }, [client, router]);
  const registerReader = useCallback((value: ReaderCommands | null) => setCommands(value), []);
  const focusSearch = useCallback(() => { if (commands?.search) commands.search(); else document.querySelector<HTMLInputElement>("[data-paper-search]")?.focus(); }, [commands]);
  useShortcuts({ ...commands, command: () => open ? changeOpen(false) : openCommand(), search: focusSearch, dismiss: () => { useReaderStore.getState().set({ activeSelection: null }); window.getSelection()?.removeAllRanges(); const top = useNotices.getState().notices[0]; if (top) useNotices.getState().dismiss(top.id); } }, open);
  const readerId = useReaderStore(s => s.documentId);
  const items: CommandItemDef[] = [
    { id: "library", label: "Open Library · 라이브러리", onSelect: () => router.push("/library") },
    { id: "import", label: "Import PDF · 논문 가져오기", onSelect: openImport, disabled: importing },
    { id: "reader", label: "Go to Reader · 이어 읽기", onSelect: () => router.push(`/reader/${readerId}`), disabled: !readerId },
    { id: "inspector", label: "Toggle Inspector · 연구 패널", onSelect: commands?.toggleInspector, disabled: !commands },
    { id: "theme", label: "Toggle Theme · 테마 변경", onSelect: toggleTheme },
    { id: "search", label: "Focus Paper Search · 논문 검색", onSelect: () => setTimeout(focusSearch, 20) },
    { id: "prev", label: "Previous Page · 이전 페이지", onSelect: commands?.previous, disabled: !commands?.previous },
    { id: "next", label: "Next Page · 다음 페이지", onSelect: commands?.next, disabled: !commands?.next },
    { id: "width", label: "Fit Width · 너비 맞춤", onSelect: commands?.fitWidth, disabled: !commands },
    { id: "page", label: "Fit Page · 페이지 맞춤", onSelect: commands?.fitPage, disabled: !commands }
  ];
  const context = useMemo(() => ({ openImport, importFiles, importing, openCommand, toggleTheme, dark, notify, registerReader }), [openImport, importFiles, importing, openCommand, toggleTheme, dark, notify, registerReader]);
  return <PaperflowContext.Provider value={context}><div className="paperflow" lang="ko" data-reader={pathname.startsWith("/reader/")}>
    <input ref={input} className="sr-only" type="file" accept=".pdf,application/pdf" multiple aria-label="Import PDF file" onChange={e => void importFiles(Array.from(e.target.files ?? []))} />
    {children}
    <CommandMenu open={open} onOpenChange={changeOpen} items={items} placeholder="명령 검색…" />
    <NotificationStack/>
    <ConfirmHost/>
  </div></PaperflowContext.Provider>;
}
