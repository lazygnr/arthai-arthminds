import { useCallback, useEffect, useImperativeHandle, useRef, useState, forwardRef } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { loadPdf } from "@/lib/pdf";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Maximize2, Download, Printer, Search, X,
} from "lucide-react";
import "./PdfViewer.css";

export type PdfViewerHandle = {
  goToPage: (page: number) => void;
};

type Props = {
  url: string;
  fileName: string;
  onSelectText?: (text: string, page: number) => void;
  onNumPages?: (n: number) => void;
};

export const PdfViewer = forwardRef<PdfViewerHandle, Props>(function PdfViewer(
  { url, fileName, onSelectText, onNumPages },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const docRef = useRef<Awaited<ReturnType<typeof loadPdf>> | null>(null);
  const renderTask = useRef<{ cancel: () => void } | null>(null);

  const [numPages, setNumPages] = useState(0);
  const [page, setPage] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [scale, setScale] = useState(1.2);
  const [fit, setFit] = useState<"width" | "page" | "custom">("width");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [findOpen, setFindOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<number[]>([]);

  useImperativeHandle(ref, () => ({
    goToPage: (p: number) => {
      if (!numPages) return;
      const next = Math.min(Math.max(1, Math.round(p)), numPages);
      setPage(next);
      setPageInput(String(next));
    },
  }), [numPages]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    loadPdf(url)
      .then((doc) => {
        if (cancelled) return;
        docRef.current = doc;
        setNumPages(doc.numPages);
        onNumPages?.(doc.numPages);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setError("We couldn't open this document.");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
      (docRef.current as unknown as { destroy?: () => void })?.destroy?.();
      docRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  const render = useCallback(async () => {
    const doc = docRef.current;
    const canvas = canvasRef.current;
    const layer = textRef.current;
    const wrap = containerRef.current;
    if (!doc || !canvas || !layer || !wrap) return;

    try {
      renderTask.current?.cancel();
    } catch {
      /* previous render already settled */
    }

    const p = await doc.getPage(page);
    const base = p.getViewport({ scale: 1 });
    const avail = wrap.clientWidth - 32;
    let effective = scale;
    if (fit === "width") effective = avail / base.width;
    if (fit === "page") effective = Math.min(avail / base.width, (wrap.clientHeight - 32) / base.height);

    const viewport = p.getViewport({ scale: effective });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(viewport.width * dpr);
    canvas.height = Math.floor(viewport.height * dpr);
    canvas.style.width = `${Math.floor(viewport.width)}px`;
    canvas.style.height = `${Math.floor(viewport.height)}px`;
    layer.style.width = `${Math.floor(viewport.width)}px`;
    layer.style.height = `${Math.floor(viewport.height)}px`;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const task = p.render({ canvasContext: ctx, viewport, canvas });
    renderTask.current = task;
    try {
      await task.promise;
    } catch {
      return;
    }

    layer.replaceChildren();
    const textContent = await p.getTextContent();
    // TextLayer is available at runtime in pdfjs-dist v4+
    const TextLayerCtor = pdfjsLib.TextLayer;
    if (TextLayerCtor) {
      const tl = new TextLayerCtor({ textContentSource: textContent, container: layer, viewport });
      await tl.render();
    }
    p.cleanup();
  }, [page, scale, fit]);

  useEffect(() => {
    if (!loading && !error) void render();
  }, [render, loading, error]);

  useEffect(() => {
    const onResize = () => {
      if (fit !== "custom") void render();
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [render, fit]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !onSelectText) return;
    const handler = () => {
      const sel = window.getSelection();
      const text = sel?.toString().trim();
      if (text && text.length > 2 && el.contains(sel!.anchorNode)) onSelectText(text, page);
    };
    el.addEventListener("mouseup", handler);
    el.addEventListener("touchend", handler);
    return () => {
      el.removeEventListener("mouseup", handler);
      el.removeEventListener("touchend", handler);
    };
  }, [onSelectText, page]);

  const go = (delta: number) => {
    const next = Math.min(Math.max(1, page + delta), numPages || 1);
    setPage(next);
    setPageInput(String(next));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); go(1); }
    if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(-1); }
  };

  const runSearch = async () => {
    const doc = docRef.current;
    if (!doc || !query.trim()) { setMatches([]); return; }
    const needle = query.toLowerCase();
    const found: number[] = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const p = await doc.getPage(i);
      const c = await p.getTextContent();
      const s = c.items.map((it) => ("str" in it ? it.str : "")).join(" ").toLowerCase();
      if (s.includes(needle)) found.push(i);
      p.cleanup();
    }
    setMatches(found);
    if (found.length) { setPage(found[0]); setPageInput(String(found[0])); }
  };

  const fullscreen = () => {
    const el = containerRef.current?.parentElement;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.();
  };

  const print = () => window.open(url, "_blank", "noopener");

  if (error) {
    return (
      <div className="h-full grid place-items-center p-6 text-center">
        <div>
          <p className="text-sm font-medium">{error}</p>
          <p className="text-xs text-muted-foreground mt-1">The file may be corrupted or still uploading.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col bg-[hsl(var(--muted)/0.25)]">
      <div className="flex items-center gap-1 border-b hairline px-2 py-1.5 flex-wrap bg-background/70 backdrop-blur">
        <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Previous page" onClick={() => go(-1)} disabled={page <= 1}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <form
          onSubmit={(e) => { e.preventDefault(); const n = Number(pageInput); if (n >= 1 && n <= numPages) setPage(n); }}
          className="flex items-center gap-1"
        >
          <Input
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value)}
            aria-label="Page number"
            className="h-8 w-12 text-center text-xs px-1"
            inputMode="numeric"
          />
          <span className="text-xs text-muted-foreground">/ {numPages || "?"}</span>
        </form>
        <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Next page" onClick={() => go(1)} disabled={page >= numPages}>
          <ChevronRight className="h-4 w-4" />
        </Button>

        <div className="mx-1 h-5 w-px bg-border" />

        <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Zoom out" onClick={() => { setFit("custom"); setScale((s) => Math.max(0.4, s - 0.2)); }}>
          <ZoomOut className="h-4 w-4" />
        </Button>
        <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Zoom in" onClick={() => { setFit("custom"); setScale((s) => Math.min(4, s + 0.2)); }}>
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button size="sm" variant={fit === "width" ? "secondary" : "ghost"} className="h-8 text-xs" onClick={() => setFit("width")}>Fit width</Button>
        <Button size="sm" variant={fit === "page" ? "secondary" : "ghost"} className="h-8 text-xs" onClick={() => setFit("page")}>Fit page</Button>

        <div className="ml-auto flex items-center gap-1">
          <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Search in document" onClick={() => setFindOpen((v) => !v)}>
            <Search className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Fullscreen" onClick={fullscreen}>
            <Maximize2 className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Print" onClick={print}>
            <Printer className="h-4 w-4" />
          </Button>
          <a href={url} download={fileName} aria-label="Download document"
            className="inline-grid h-8 w-8 place-items-center rounded-md hover:bg-muted/60 transition-fast">
            <Download className="h-4 w-4" />
          </a>
        </div>
      </div>

      {findOpen && (
        <div className="flex items-center gap-2 border-b hairline px-2 py-1.5">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") void runSearch(); }}
            placeholder="Search in document"
            aria-label="Search in document"
            className="h-8 text-xs"
          />
          <Button size="sm" className="h-8 text-xs" onClick={() => void runSearch()}>Find</Button>
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {query && matches.length === 0 ? "No pages" : matches.length ? `${matches.length} page(s)` : ""}
          </span>
          <Button size="icon" variant="ghost" className="h-8 w-8" aria-label="Close search" onClick={() => setFindOpen(false)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {matches.length > 0 && (
        <div className="flex gap-1 overflow-x-auto border-b hairline px-2 py-1">
          {matches.map((m) => (
            <button key={m} onClick={() => { setPage(m); setPageInput(String(m)); }}
              className={`rounded px-2 py-0.5 text-[11px] font-mono transition-fast ${m === page ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-muted/50"}`}>
              p{m}
            </button>
          ))}
        </div>
      )}

      <div
        ref={containerRef}
        tabIndex={0}
        onKeyDown={onKeyDown}
        aria-label="PDF document"
        className="flex-1 overflow-auto p-4 outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        {loading ? (
          <div className="mx-auto h-[70%] w-full max-w-[720px] animate-pulse rounded-md bg-muted/40" />
        ) : (
          <div className="relative mx-auto w-fit shadow-sm">
            <canvas ref={canvasRef} className="block rounded-sm bg-white" />
            <div ref={textRef} className="arth-textlayer" />
          </div>
        )}
      </div>
    </div>
  );
});
