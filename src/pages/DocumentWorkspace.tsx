import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { PdfViewer, PdfViewerHandle } from "@/components/pdf/PdfViewer";
import {
  DocAnalysis, DocNumber, Concept, Definition, analyzeDocuments, askDocuments, analysisToMarkdown,
} from "@/lib/docAI";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft, Sparkles, Save, MessageCircle, Highlighter, Send, Loader2, BookOpen,
  Copy, RotateCcw, StickyNote,
} from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";

type DocRow = {
  id: string; user_id: string; title: string; file_path: string;
  page_count: number; subject: string | null; status: string; error_message: string | null; extracted_text: string | null;
};
type Highlight = {
  id: string; page_number: number; selected_text: string; highlight_type: string; note: string | null;
};
type ChatMsg = { id?: string; role: "user" | "assistant"; content: string };

const HIGHLIGHT_TYPES = [
  { id: "important", label: "Important" },
  { id: "definition", label: "Definition" },
  { id: "formula", label: "Formula" },
  { id: "question", label: "Question" },
  { id: "review", label: "Review later" },
] as const;

const CITATION_RE = /\((?:Source:\s*)?(?:Page|p\.?)\s*(\d+)\)/gi;

export default function DocumentWorkspace() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const nav = useNavigate();
  const viewerRef = useRef<PdfViewerHandle>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [doc, setDoc] = useState<DocRow | null>(null);
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<DocAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [chat, setChat] = useState<ChatMsg[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatBusy, setChatBusy] = useState(false);
  const [selection, setSelection] = useState<{ text: string; page: number } | null>(null);
  const [savingNote, setSavingNote] = useState(false);
  const [pendingAsk, setPendingAsk] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !id) return;
    (async () => {
      const { data } = await supabase.from("documents").select("*").eq("id", id).eq("user_id", user.id).maybeSingle();
      if (!data) { nav("/app/documents", { replace: true }); return; }
      const row = data as DocRow & { extracted_text: string | null };
      setDoc(row);
      if (row.file_path) {
        const { data: signed } = await supabase.storage.from("documents").createSignedUrl(row.file_path, 3600);
        if (signed?.signedUrl) setFileUrl(signed.signedUrl);
      }
      const { data: an } = await supabase.from("document_analysis").select("payload").eq("document_id", id).maybeSingle();
      if (an?.payload) setAnalysis(an.payload as DocAnalysis);
      const { data: hl } = await supabase.from("document_highlights").select("*").eq("document_id", id).order("created_at");
      setHighlights((hl as Highlight[]) || []);
      const { data: msgs } = await supabase.from("document_messages").select("id,role,content").eq("document_id", id).order("created_at");
      setChat((msgs as ChatMsg[]) || []);
    })();
  }, [user, id, nav]);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [chat]);

  const goToPage = useCallback((p: number) => {
    viewerRef.current?.goToPage(p);
    if (window.innerWidth < 768) document.getElementById("pdf-viewer-wrap")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const runAnalysis = async () => {
    if (!doc || !doc.extracted_text) return;
    setAnalyzing(true);
    try {
      const a = await analyzeDocuments([{ title: doc.title, text: doc.extracted_text }]);
      setAnalysis(a);
      await supabase.from("document_analysis").upsert(
        { document_id: doc.id, user_id: user!.id, payload: a },
        { onConflict: "document_id" },
      );
      toast.success("Analysis ready");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Arth couldn't complete the analysis. Try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  const persistMsg = async (role: string, content: string) => {
    if (!doc || !user) return;
    const { data } = await supabase
      .from("document_messages")
      .insert({ document_id: doc.id, user_id: user.id, role, content })
      .select("id")
      .single();
    return data?.id as string | undefined;
  };

  const sendQuestion = useCallback(async (question: string, allowGeneral = false) => {
    if (!doc?.extracted_text || !question.trim() || chatBusy) return;
    const userMsg: ChatMsg = { role: "user", content: question };
    const asstMsg: ChatMsg = { role: "assistant", content: "" };
    setChat((c) => [...c, userMsg, asstMsg]);
    setChatInput("");
    setChatBusy(true);
    try {
      const finalText = await askDocuments({
        documents: [{ title: doc.title, text: doc.extracted_text }],
        question,
        history: chat.slice(-6).map((m) => ({ role: m.role, content: m.content })),
        allowGeneral,
        onDelta: (acc) => setChat((c) => {
          const next = [...c];
          next[next.length - 1] = { ...next[next.length - 1], content: acc };
          return next;
        }),
      });
      setChat((c) => {
        const next = [...c];
        next[next.length - 1] = { ...next[next.length - 1], content: finalText };
        return next;
      });
      await persistMsg("user", question);
      await persistMsg("assistant", finalText);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Arth couldn't answer. Try again.";
      setChat((c) => {
        const next = [...c];
        next[next.length - 1] = { ...next[next.length - 1], content: `_${msg}_` };
        return next;
      });
    } finally {
      setChatBusy(false);
    }
  }, [doc, chat, chatBusy]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (pendingAsk) {
      const q = pendingAsk;
      setPendingAsk(null);
      void sendQuestion(q);
    }
  }, [pendingAsk, sendQuestion]);

  const addHighlight = async (type: string) => {
    if (!selection || !doc || !user) return;
    const { data, error } = await supabase
      .from("document_highlights")
      .insert({ document_id: doc.id, user_id: user.id, page_number: selection.page, selected_text: selection.text, highlight_type: type })
      .select()
      .single();
    if (error) { toast.error(error.message); return; }
    setHighlights((h) => [...h, data as Highlight]);
    setSelection(null);
    window.getSelection()?.removeAllRanges();
    toast.success("Highlight saved");
  };

  const delHighlight = async (hlId: string) => {
    await supabase.from("document_highlights").delete().eq("id", hlId);
    setHighlights((h) => h.filter((x) => x.id !== hlId));
  };

  const saveAnalysisToNotes = async () => {
    if (!doc || !user) return;
    setSavingNote(true);
    try {
      const md = analysis
        ? analysisToMarkdown(doc.title, doc.id, analysis)
        : `# ${doc.title}\n\n[Open document](/app/documents/${doc.id})\n\n`;
      const { error } = await supabase.from("notes").insert({ user_id: user.id, title: `${doc.title} (Study Sheet)`, content: md, subject: doc.title });
      if (error) throw error;
      toast.success("Saved to Arth Notes");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't save to notes.");
    } finally {
      setSavingNote(false);
    }
  };

  const saveAnswerToNote = async (content: string, question: string) => {
    if (!user || !doc) return;
    const md = `# ${question}\n\nFrom: ${doc.title} ([open document](/app/documents/${doc.id}))\n\n${content}`;
    const { error } = await supabase.from("notes").insert({ user_id: user.id, title: question.slice(0, 80), content: md, subject: doc.title });
    if (error) toast.error(error.message);
    else toast.success("Saved to Arth Notes");
  };

  if (!doc) {
    return (
      <div className="grid h-[calc(100dvh-3rem)] place-items-center">
        <p className="text-sm text-muted-foreground animate-pulse">Opening document…</p>
      </div>
    );
  }

  const panel = (
    <Tabs defaultValue="analysis" className="flex h-full flex-col">
      <TabsList className="mx-3 mt-2 grid grid-cols-3">
        <TabsTrigger value="analysis" className="text-xs">Analysis</TabsTrigger>
        <TabsTrigger value="chat" className="text-xs">Chat</TabsTrigger>
        <TabsTrigger value="marks" className="text-xs">Highlights{highlights.length ? ` (${highlights.length})` : ""}</TabsTrigger>
      </TabsList>

      <TabsContent value="analysis" className="flex-1 overflow-y-auto px-4 py-4 m-0">
        {!analysis && !analyzing && (
          <div className="text-center py-10">
            <Sparkles className="mx-auto h-6 w-6 text-primary" strokeWidth={1.5} />
            <p className="mt-3 text-sm font-medium">Analyse this document</p>
            <p className="mt-1 text-xs text-muted-foreground">Summary, key concepts, definitions, numbers, revision notes and questions.</p>
            <Button className="mt-4" onClick={() => void runAnalysis()}>
              <Sparkles className="h-4 w-4" /> Generate analysis
            </Button>
          </div>
        )}
        {analyzing && (
          <div className="py-10 text-center">
            <Loader2 className="mx-auto h-5 w-5 animate-spin text-primary" />
            <p className="mt-3 text-sm text-muted-foreground">Analyzing… this can take a minute for large documents.</p>
          </div>
        )}
        {analysis && !analyzing && (
          <div className="space-y-6 text-[13px] leading-relaxed">
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={savingNote} onClick={() => void saveAnalysisToNotes()}>
                <Save className="h-3.5 w-3.5" /> Save to Arth Notes
              </Button>
              <Button size="sm" variant="ghost" onClick={() => void runAnalysis()}>
                <RotateCcw className="h-3.5 w-3.5" /> Regenerate
              </Button>
            </div>

            {analysis.summary && (
              <section>
                <h3 className="font-display text-sm font-semibold">Summary</h3>
                <div className="mt-1.5 text-muted-foreground prose prose-sm dark:prose-invert max-w-none">
                  <ReactMarkdown>{analysis.summary}</ReactMarkdown>
                </div>
              </section>
            )}

            {!!analysis.key_concepts?.length && (
              <section>
                <h3 className="font-display text-sm font-semibold">Key Concepts</h3>
                <ul className="mt-1.5 space-y-2">
                  {analysis.key_concepts.map((c: Concept, i) => (
                    <li key={i} className="rounded-md border border-border/40 p-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium">{c.title}</p>
                        <button onClick={() => goToPage(c.page)} className="shrink-0 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-mono text-primary hover:bg-primary/20 transition-fast">
                          p{c.page}
                        </button>
                      </div>
                      <p className="mt-1 text-muted-foreground">{c.explanation}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {!!analysis.definitions?.length && (
              <section>
                <h3 className="font-display text-sm font-semibold">Definitions</h3>
                <ul className="mt-1.5 space-y-1.5">
                  {analysis.definitions.map((d: Definition, i) => (
                    <li key={i}>
                      <span className="font-medium">{d.term}</span>
                      <span className="text-muted-foreground">: {d.definition} </span>
                      <button onClick={() => goToPage(d.page)} className="text-[10px] font-mono text-primary hover:underline">p{d.page}</button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {!!analysis.numbers?.length && (
              <section>
                <h3 className="font-display text-sm font-semibold">Important Numbers</h3>
                <ul className="mt-1.5 space-y-1.5">
                  {analysis.numbers.map((n: DocNumber, i) => (
                    <li key={i} className="flex items-baseline gap-2">
                      <span className="font-mono font-medium text-primary">{n.value}</span>
                      <span className="text-muted-foreground flex-1">{n.label}. {n.context}</span>
                      <button onClick={() => goToPage(n.page)} className="text-[10px] font-mono text-primary hover:underline">p{n.page}</button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {analysis.revision_notes && (
              <section>
                <h3 className="font-display text-sm font-semibold">Revision Notes</h3>
                <div className="mt-1.5 text-muted-foreground prose prose-sm dark:prose-invert max-w-none">
                  <ReactMarkdown>{analysis.revision_notes}</ReactMarkdown>
                </div>
              </section>
            )}

            {analysis.questions && (
              <section>
                <h3 className="font-display text-sm font-semibold">Practice Questions</h3>
                <div className="mt-1.5 space-y-3">
                  {(["short_answer", "conceptual", "exam_style"] as const).map((kind) => {
                    const list = analysis.questions?.[kind];
                    if (!list?.length) return null;
                    const label = kind === "short_answer" ? "Short answer" : kind === "conceptual" ? "Conceptual" : "Exam style";
                    return (
                      <div key={kind}>
                        <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground/70">{label}</p>
                        <ol className="mt-1 list-decimal space-y-1 pl-4 text-muted-foreground">
                          {list.map((q, i) => <li key={i}>{q}</li>)}
                        </ol>
                      </div>
                    );
                  })}
                  {!!analysis.questions.mcq?.length && (
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground/70">Multiple choice</p>
                      <div className="mt-1 space-y-2">
                        {analysis.questions.mcq.map((m, i) => (
                          <details key={i} className="rounded-md border border-border/40 p-2">
                            <summary className="cursor-pointer text-muted-foreground">{m.question}</summary>
                            <ul className="mt-1.5 space-y-0.5 pl-4">
                              {m.options.map((o, j) => <li key={j} className={o === m.answer ? "text-primary font-medium" : "text-muted-foreground"}>{o}</li>)}
                            </ul>
                          </details>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )}

            {!!analysis.suggested_prompts?.length && (
              <section>
                <h3 className="font-display text-sm font-semibold">Ask Arth</h3>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {analysis.suggested_prompts.map((p, i) => (
                    <button key={i} onClick={() => setPendingAsk(p)}
                      className="rounded-full border border-border/50 px-3 py-1 text-xs text-muted-foreground hover:border-primary/40 hover:text-foreground transition-fast">
                      {p}
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </TabsContent>

      <TabsContent value="chat" className="flex flex-1 flex-col overflow-hidden m-0">
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
          {chat.length === 0 && (
            <div className="py-8 text-center">
              <MessageCircle className="mx-auto h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
              <p className="mt-2 text-sm font-medium">Chat with this document</p>
              <p className="mt-1 text-xs text-muted-foreground">Arth answers only from this PDF and cites pages.</p>
            </div>
          )}
          {chat.map((m, i) => (
            <div key={m.id || i} className={m.role === "user" ? "flex justify-end" : ""}>
              <div className={m.role === "user"
                ? "max-w-[85%] rounded-lg bg-primary/10 px-3 py-2 text-[13px]"
                : "max-w-[95%] text-[13px] prose prose-sm dark:prose-invert max-w-none"}>
                {m.role === "assistant" ? (
                  <>
                    <CitedMarkdown text={m.content} onCite={goToPage} />
                    {m.content && !chatBusy && (
                      <div className="mt-1 flex gap-1 not-prose">
                        <button onClick={() => void saveAnswerToNote(m.content, chat[i - 1]?.content || "Document answer")}
                          className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-fast">
                          <StickyNote className="h-3 w-3" /> Save to Notes
                        </button>
                        <button onClick={() => { void navigator.clipboard.writeText(m.content); toast.success("Copied"); }}
                          className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-fast">
                          <Copy className="h-3 w-3" /> Copy
                        </button>
                        {i === chat.length - 1 && (
                          <button onClick={() => {
                            const q = chat[i - 1]?.content;
                            if (q) { setChat((c) => c.slice(0, -2)); void sendQuestion(q); }
                          }}
                            className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-fast">
                            <RotateCcw className="h-3 w-3" /> Regenerate
                          </button>
                        )}
                      </div>
                    )}
                    {!m.content && chatBusy && <span className="text-muted-foreground">Thinking…</span>}
                  </>
                ) : m.content}
              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>
        <form
          onSubmit={(e) => { e.preventDefault(); void sendQuestion(chatInput); }}
          className="flex items-center gap-2 border-t hairline p-2"
        >
          <Input
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Ask about this document"
            aria-label="Ask about this document"
            className="h-9 text-sm"
          />
          <Button size="icon" type="submit" className="h-9 w-9 shrink-0" aria-label="Send" disabled={chatBusy || !chatInput.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </TabsContent>

      <TabsContent value="marks" className="flex-1 overflow-y-auto px-4 py-4 m-0">
        {selection && (
          <div className="mb-4 rounded-md border border-primary/30 bg-primary/5 p-3">
            <p className="text-[11px] font-mono uppercase tracking-wider text-primary">Selected on page {selection.page}</p>
            <p className="mt-1 line-clamp-3 text-xs text-muted-foreground">"{selection.text}"</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {HIGHLIGHT_TYPES.map((t) => (
                <button key={t.id} onClick={() => void addHighlight(t.id)}
                  className="rounded-full border border-border/50 px-2.5 py-1 text-[11px] hover:border-primary/40 hover:text-foreground transition-fast">
                  <Highlighter className="mr-1 inline h-3 w-3" />{t.label}
                </button>
              ))}
              <button onClick={() => { setPendingAsk(`Explain this section in simple terms: "${selection.text.slice(0, 400)}"`); setSelection(null); }}
                className="rounded-full border border-primary/40 px-2.5 py-1 text-[11px] text-primary hover:bg-primary/10 transition-fast">
                Ask Arth
              </button>
            </div>
          </div>
        )}
        {highlights.length === 0 && !selection && (
          <div className="py-10 text-center">
            <Highlighter className="mx-auto h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
            <p className="mt-2 text-sm font-medium">No highlights yet</p>
            <p className="mt-1 text-xs text-muted-foreground">Select text in the PDF to highlight it.</p>
          </div>
        )}
        <ul className="space-y-2">
          {highlights.map((h) => (
            <li key={h.id} className="rounded-md border border-border/40 p-2.5 text-[13px]">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-mono uppercase tracking-wide text-muted-foreground">
                  {HIGHLIGHT_TYPES.find((t) => t.id === h.highlight_type)?.label || h.highlight_type}
                </span>
                <div className="flex items-center gap-2">
                  <button onClick={() => goToPage(h.page_number)} className="text-[10px] font-mono text-primary hover:underline">p{h.page_number}</button>
                  <button onClick={() => void delHighlight(h.id)} className="text-[10px] text-muted-foreground hover:text-destructive transition-fast">Delete</button>
                </div>
              </div>
              <p className="mt-1.5 text-muted-foreground">"{h.selected_text.length > 220 ? h.selected_text.slice(0, 220) + "…" : h.selected_text}"</p>
              <button
                onClick={() => setPendingAsk(`Explain this section in simple terms: "${h.selected_text.slice(0, 400)}"`)}
                className="mt-1.5 text-[11px] text-primary hover:underline"
              >
                Ask Arth about this
              </button>
            </li>
          ))}
        </ul>
      </TabsContent>
    </Tabs>
  );

  return (
    <div className="flex h-[calc(100dvh-3rem)] flex-col">
      <div className="flex items-center gap-2 border-b hairline px-3 py-2">
        <Button size="sm" variant="ghost" onClick={() => nav("/app/documents")} aria-label="Back to documents">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{doc.title}</p>
          <p className="text-[11px] text-muted-foreground">{doc.page_count} pages{doc.subject ? ` · ${doc.subject}` : ""}</p>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <div id="pdf-viewer-wrap" className="min-h-[55dvh] flex-1 md:min-h-0">
          {fileUrl ? (
            <PdfViewer
              ref={viewerRef}
              url={fileUrl}
              fileName={`${doc.title}.pdf`}
              onSelectText={(text, page) => setSelection({ text, page })}
            />
          ) : (
            <div className="grid h-full place-items-center">
              <p className="text-sm text-muted-foreground animate-pulse">Loading document…</p>
            </div>
          )}
        </div>
        <aside className="min-h-0 w-full flex-1 border-t hairline md:w-[380px] md:flex-none md:border-l md:border-t-0">
          {panel}
        </aside>
      </div>
    </div>
  );
}

function CitedMarkdown({ text, onCite }: { text: string; onCite: (p: number) => void }) {
  const parts: { t: string; page?: number }[] = [];
  let last = 0;
  CITATION_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = CITATION_RE.exec(text))) {
    if (m.index > last) parts.push({ t: text.slice(last, m.index) });
    parts.push({ t: m[0], page: Number(m[1]) });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ t: text.slice(last) });

  return (
    <>
      {parts.map((part, i) =>
        part.page ? (
          <button key={i} onClick={() => onCite(part.page!)}
            className="mx-0.5 rounded bg-primary/10 px-1 py-0.5 text-[10px] font-mono text-primary hover:bg-primary/20 transition-fast not-prose align-baseline">
            p{part.page}
          </button>
        ) : (
          <ReactMarkdown key={i} components={{ p: "span" }}>{part.t}</ReactMarkdown>
        ),
      )}
    </>
  );
}
