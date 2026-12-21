import { useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  ArrowDownRight, ArrowRight, BookOpen, Brain, BriefcaseBusiness, Check,
  ChevronRight, FileText, Home, Map, MessageCircle, Network, NotebookPen,
  Play, Plus, Search, Send, Sparkles, TimerReset, Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import arthAIImage from "@/assets/arth-ai-mobile.jpg.asset.json";
import homeImage from "@/assets/study-home-mobile.jpg.asset.json";
import notesImage from "@/assets/arth-notes-mobile.jpg.asset.json";
import timerImage from "@/assets/arth-timer-scroll-preview.jpg.asset.json";

type FeatureKey = "ai" | "home" | "notes" | "pdf" | "mindmaps" | "timer";

const FEATURES: { key: FeatureKey; label: string; shortLabel: string; description: string; icon: typeof Brain }[] = [
  { key: "ai", label: "Arth AI", shortLabel: "Arth AI", description: "A commerce mentor for concepts, exam prep, and the questions in between.", icon: Brain },
  { key: "home", label: "Study Home", shortLabel: "Home", description: "Your focus, study progress, and commerce briefing in one calm place.", icon: Home },
  { key: "notes", label: "Arth Notes", shortLabel: "Notes", description: "Keep class notes and revision material organised around your learning.", icon: NotebookPen },
  { key: "pdf", label: "PDF Intelligence", shortLabel: "PDFs", description: "Read course documents with page-aware answers and useful references.", icon: FileText },
  { key: "mindmaps", label: "Mind Maps", shortLabel: "Mind Maps", description: "Connect ideas and see commerce topics as a clear, explorable structure.", icon: Network },
  { key: "timer", label: "Arth Timer", shortLabel: "Timer", description: "Settle into a focused session and choose a visual study atmosphere.", icon: TimerReset },
];

const PROMPT_COPY = {
  title: "Your Arth journey starts here.",
  description: "Create your Arth ID to unlock your personal learning workspace and use Arth AI.",
};

const desktopNavigation = [
  { key: "home" as const, label: "Study Home", icon: Home },
  { key: "ai" as const, label: "Arth AI", icon: Sparkles },
  { key: "notes" as const, label: "Notes", icon: NotebookPen },
  { key: "pdf" as const, label: "Documents", icon: FileText },
  { key: "mindmaps" as const, label: "Mind Maps", icon: Network },
  { key: "timer" as const, label: "Focus Timer", icon: TimerReset },
];

function ContentButton({ children, onClick, className = "", variant = "outline" }: {
  children: ReactNode; onClick: () => void; className?: string; variant?: "outline" | "ghost" | "default";
}) {
  return <Button type="button" variant={variant} onClick={onClick} className={className}>{children}</Button>;
}

function DesktopPreview({ feature, onUse, onSelect }: { feature: FeatureKey; onUse: (action: string) => void; onSelect: (feature: FeatureKey) => void }) {
  const [selectedTheme, setSelectedTheme] = useState("Ocean");
  const selected = FEATURES.find((item) => item.key === feature) ?? FEATURES[0];
  const TimerIcon = TimerReset;

  return (
    <div className="hidden md:block overflow-hidden rounded-lg border hairline bg-background shadow-[var(--shadow-elegant)]">
      <div className="flex h-10 items-center gap-2 border-b hairline px-4" aria-hidden="true">
        <span className="h-2.5 w-2.5 rounded-full bg-destructive/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-secondary/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-primary/70" />
        <div className="ml-5 flex h-6 min-w-0 flex-1 items-center justify-center rounded-sm bg-card px-3 text-[10px] text-muted-foreground">
          Your study workspace · Preview
        </div>
        <span className="w-10" />
      </div>
      <div className="grid min-h-[490px] grid-cols-[190px_minmax(0,1fr)] lg:min-h-[540px]">
        <aside className="flex flex-col border-r hairline bg-card/40 p-4">
          <div className="mb-7 flex items-center gap-2 px-2">
            <span className="grid h-7 w-7 place-items-center rounded-md border hairline text-primary"><Sparkles className="h-4 w-4" /></span>
            <span className="font-display text-sm font-semibold">Arth <span className="text-muted-foreground">A.I</span></span>
          </div>
          <p className="px-2 pb-2 text-[9px] font-mono uppercase text-muted-foreground">Workspace</p>
          <nav aria-label="Showcase workspace" className="space-y-1">
            {desktopNavigation.map((item) => {
              const Icon = item.icon;
              const active = item.key === feature;
              return (
                <button key={item.key} type="button" onClick={() => onSelect(item.key)}
                  aria-current={active ? "page" : undefined}
                  className={`flex h-9 w-full items-center gap-2.5 rounded-sm px-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"}`}>
                  <Icon className="h-4 w-4" strokeWidth={1.8} />{item.label}
                </button>
              );
            })}
          </nav>
          <div className="mt-auto border-t hairline pt-4">
            <button type="button" onClick={() => onUse("Open your Arth ID")} className="flex w-full items-center gap-2.5 rounded-sm px-2 py-2 text-xs text-muted-foreground hover:bg-muted/60 hover:text-foreground">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-muted text-[10px] font-semibold text-foreground">A</span>
              Your Arth ID
            </button>
          </div>
        </aside>

        <main className="min-w-0 p-6 lg:p-9" aria-label={`${selected.label} desktop preview`}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={feature} initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.2 }} className="h-full">
              {feature === "ai" && <DesktopAI onUse={onUse} />}
              {feature === "home" && <DesktopHome onUse={onUse} />}
              {feature === "notes" && <DesktopNotes onUse={onUse} />}
              {feature === "pdf" && <DesktopPDF onUse={onUse} />}
              {feature === "mindmaps" && <DesktopMindMap onUse={onUse} />}
              {feature === "timer" && <DesktopTimer selectedTheme={selectedTheme} setSelectedTheme={setSelectedTheme} onUse={onUse} />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function DesktopAI({ onUse }: { onUse: (action: string) => void }) {
  const [message, setMessage] = useState("");
  const submit = (event: FormEvent) => { event.preventDefault(); if (message.trim()) onUse("Send a message to Arth AI"); };
  return <div className="mx-auto flex h-full max-w-3xl flex-col">
    <div className="border-b hairline pb-5">
      <p className="text-[10px] font-mono uppercase text-muted-foreground">Commerce mentor</p>
      <h3 className="mt-1 font-display text-xl font-semibold">Arth AI</h3>
    </div>
    <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
      <span className="mb-4 grid h-12 w-12 place-items-center rounded-lg border hairline text-primary"><Sparkles className="h-6 w-6" /></span>
      <h4 className="font-display text-2xl font-semibold">Welcome to Arth A.I</h4>
      <p className="mt-2 text-sm text-muted-foreground">Your personal commerce mentor.</p>
      <div className="mt-8 grid w-full max-w-xl grid-cols-2 gap-2 text-left">
        {["Explain depreciation with a simple example", "Help me revise the balance sheet", "What is working capital?", "Plan my CA Foundation study week"].map((prompt) =>
          <button type="button" key={prompt} onClick={() => onUse("Try a suggested AI question")} className="min-h-14 rounded-md border hairline bg-card/60 px-3 py-2.5 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{prompt}</button>
        )}
      </div>
    </div>
    <form onSubmit={submit} className="flex items-center gap-2 rounded-md border hairline bg-card/50 p-2">
      <input value={message} onChange={(event) => setMessage(event.target.value)} aria-label="Ask Arth AI" placeholder="Ask Arth anything about commerce..." className="min-w-0 flex-1 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-muted-foreground" />
      <Button type="submit" size="icon" aria-label="Send message" className="shrink-0"><Send className="h-4 w-4" /></Button>
    </form>
  </div>;
}

function DesktopHome({ onUse }: { onUse: (action: string) => void }) {
  return <div className="space-y-7">
    <div><p className="text-[10px] font-mono uppercase text-muted-foreground">Your study space</p><h3 className="mt-2 font-display text-3xl font-semibold">Good evening.</h3><p className="mt-2 text-sm text-muted-foreground">Your next idea is waiting.</p></div>
    <div className="grid grid-cols-[1.15fr_0.85fr] gap-4">
      <section className="rounded-md border hairline bg-card/50 p-5"><p className="text-[10px] font-mono uppercase text-muted-foreground">Today's focus</p><h4 className="mt-4 font-display text-xl font-semibold">Investment Banker</h4><p className="mt-1 text-sm text-muted-foreground">Continue: Business</p><div className="mt-6 flex justify-between text-[10px] text-muted-foreground"><span>0 min studied today</span><span>120 min goal</span></div><div className="mt-2 h-1 rounded-full bg-muted"><div className="h-full w-[8%] rounded-full bg-primary" /></div><div className="mt-5 flex flex-wrap gap-2"><ContentButton onClick={() => onUse("Continue learning")} variant="default" className="h-9 text-xs">Continue learning <ArrowRight className="ml-2 h-3.5 w-3.5" /></ContentButton><ContentButton onClick={() => onUse("Start a focus session")} className="h-9 text-xs"><Play className="mr-2 h-3.5 w-3.5" />Start focus</ContentButton></div></section>
      <section className="rounded-md border hairline p-5"><div className="flex items-center justify-between"><p className="text-[10px] font-mono uppercase text-muted-foreground">Briefing preview</p><span className="text-[9px] text-muted-foreground">Sample layout</span></div>{["Markets and business", "Policy updates", "Corporate finance"].map((item, index) => <div key={item} className="flex items-start gap-3 border-b hairline py-4 last:border-0"><span className="mt-0.5 text-[10px] font-mono text-muted-foreground">0{index + 1}</span><span className="text-xs leading-relaxed">{item} · Commerce and finance briefing</span></div>)}</section>
    </div>
    <p className="flex items-center gap-2 text-[10px] text-muted-foreground"><BookOpen className="h-3.5 w-3.5 text-primary" /> Personal progress is available with your Arth ID</p>
  </div>;
}

function DesktopNotes({ onUse }: { onUse: (action: string) => void }) {
  const [query, setQuery] = useState("");
  const notes = ["Business", "Financial Accounting · Ch 4", "Working Capital"];
  const shown = notes.filter((note) => note.toLowerCase().includes(query.toLowerCase()));
  return <div className="grid h-full grid-cols-[210px_minmax(0,1fr)] gap-6">
    <section className="border-r hairline pr-4">
      <Button onClick={() => onUse("Create a new note")} className="h-9 w-full text-xs"><Plus className="mr-2 h-4 w-4" />New note</Button>
      <label className="mt-3 flex items-center gap-2 rounded-sm border hairline px-2.5"><Search className="h-3.5 w-3.5 text-muted-foreground" /><input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search notes" placeholder="Search notes..." className="h-9 w-full min-w-0 bg-transparent text-xs outline-none" /></label>
      <div className="mt-4 space-y-1">{shown.map((note, i) => <button type="button" key={note} onClick={() => onUse("Open a saved note")} className={`block w-full rounded-sm p-2.5 text-left ${i === 0 ? "bg-primary/10" : "hover:bg-muted/50"}`}><span className="block text-xs font-medium">{note}</span><span className="mt-1 block truncate text-[10px] text-muted-foreground">A business is an organization or activity...</span></button>)}{shown.length === 0 && <p className="p-2 text-xs text-muted-foreground">No matching notes</p>}</div>
    </section>
    <article className="min-w-0 px-2 py-2"><p className="text-[10px] font-mono uppercase text-muted-foreground">Last edited just now</p><h3 className="mt-4 font-display text-2xl font-semibold">Business</h3><p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">A business is an organization or activity that provides goods or services to meet a need. Capture a concept here, then build it into your own revision notes.</p><button type="button" onClick={() => onUse("Edit and save a note")} className="mt-7 flex items-center gap-2 text-xs text-primary"><Plus className="h-3.5 w-3.5" />Continue this note</button></article>
  </div>;
}

function DesktopPDF({ onUse }: { onUse: (action: string) => void }) {
  return <div className="space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-[10px] font-mono uppercase text-muted-foreground">PDF intelligence</p><h3 className="mt-2 font-display text-2xl font-semibold">Read with context.</h3><p className="mt-1 text-sm text-muted-foreground">Explore a document, then ask about what matters.</p></div><Button onClick={() => onUse("Upload a PDF")}><Upload className="mr-2 h-4 w-4" />Upload PDF</Button></div>
    <div className="grid min-h-[300px] grid-cols-[1fr_0.72fr] gap-4">
      <div className="rounded-md border hairline bg-card/40 p-6"><div className="mx-auto max-w-sm border hairline bg-background p-6 shadow-sm"><div className="flex items-center gap-2 text-xs font-semibold"><FileText className="h-4 w-4 text-primary" /> Course document preview</div><p className="mt-2 text-[10px] text-muted-foreground">Document page · Reading view</p><div className="mt-6 space-y-3"><div className="h-2 w-2/3 rounded-full bg-muted" /><div className="h-1.5 w-full rounded-full bg-muted" /><div className="h-1.5 w-11/12 rounded-full bg-muted" /><div className="rounded-sm bg-primary/10 px-2 py-2 text-[10px] leading-relaxed text-muted-foreground">Selected passage from your document</div><div className="h-1.5 w-4/5 rounded-full bg-muted" /><div className="h-1.5 w-10/12 rounded-full bg-muted" /></div><p className="mt-6 text-right text-[9px] text-muted-foreground">Page reference</p></div></div>
      <div className="flex flex-col rounded-md border hairline p-4"><p className="text-[10px] font-mono uppercase text-muted-foreground">Document assistant</p><div className="mt-4 rounded-sm bg-card p-3 text-xs leading-relaxed">Ask a question about the current page.</div><div className="mt-3 rounded-sm border hairline p-3 text-xs leading-relaxed text-muted-foreground">Answers can include page references to help you return to the source.</div><Button onClick={() => onUse("Ask a question about a PDF")} variant="outline" className="mt-auto w-full text-xs">Ask Arth about this page <ArrowRight className="ml-2 h-3.5 w-3.5" /></Button></div>
    </div>
  </div>;
}

function DesktopMindMap({ onUse }: { onUse: (action: string) => void }) {
  return <div className="space-y-5">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-[10px] font-mono uppercase text-muted-foreground">Mind Maps</p><h3 className="mt-2 font-display text-2xl font-semibold">See how ideas connect.</h3></div><Button onClick={() => onUse("Create a mind map")}><Plus className="mr-2 h-4 w-4" />Create mind map</Button></div>
    <div className="relative grid min-h-[315px] place-items-center overflow-hidden rounded-md border hairline bg-card/30">
      <svg viewBox="0 0 720 300" className="absolute inset-0 h-full w-full" aria-label="Preview of a balance sheet mind map" role="img">
        <g fill="none" stroke="hsl(var(--border))" strokeWidth="2"><path d="M360 150 C280 150 270 68 192 68"/><path d="M360 150 C280 150 270 150 192 150"/><path d="M360 150 C280 150 270 232 192 232"/><path d="M360 150 C440 150 450 100 530 100"/><path d="M360 150 C440 150 450 200 530 200"/></g>
        <g fontFamily="system-ui" textAnchor="middle"><rect x="286" y="126" width="148" height="48" rx="7" fill="hsl(var(--primary))"/><text x="360" y="155" fill="hsl(var(--primary-foreground))" fontSize="15" fontWeight="600">Balance Sheet</text>{[[192,68,"Assets"],[192,150,"Liabilities"],[192,232,"Equity"],[530,100,"Current ratio"],[530,200,"Working capital"]].map(([x,y,label]) => <g key={label as string}><rect x={Number(x)-67} y={Number(y)-19} width="134" height="38" rx="6" fill="hsl(var(--background))" stroke="hsl(var(--border))"/><text x={Number(x)} y={Number(y)+5} fill="hsl(var(--foreground))" fontSize="13">{label as string}</text></g>)}</g>
      </svg>
      <span className="absolute bottom-3 left-3 flex items-center gap-1.5 text-[10px] text-muted-foreground"><Map className="h-3.5 w-3.5 text-primary" /> Balance Sheet · Concept map</span>
    </div>
  </div>;
}

function DesktopTimer({ selectedTheme, setSelectedTheme, onUse }: { selectedTheme: string; setSelectedTheme: (theme: string) => void; onUse: (action: string) => void }) {
  return <div className="grid h-full grid-cols-[1fr_0.9fr] items-center gap-8">
    <div><p className="text-[10px] font-mono uppercase text-muted-foreground">Arth Focus · Personal timer</p><h3 className="mt-2 font-display text-2xl font-semibold">Make space to focus.</h3><p className="mt-2 text-sm text-muted-foreground">A 25-minute deep work session.</p><div className="mt-12 flex items-center gap-4"><div className="grid h-20 w-20 place-items-center rounded-full border-4 border-primary/30"><TimerReset className="h-8 w-8 text-primary" /></div><div><div className="font-display text-5xl font-medium tabular-nums">25:00</div><p className="mt-1 text-[9px] font-mono uppercase text-muted-foreground">Focus session</p></div></div><div className="mt-7 flex gap-2"><Button onClick={() => onUse("Start a focus session")}><Play className="mr-2 h-4 w-4" />Start focus</Button><Button onClick={() => onUse("Save a focus session")} variant="outline">Save session</Button></div></div>
    <div className="rounded-md border hairline p-4"><p className="text-[10px] font-mono uppercase text-muted-foreground">Choose a visual theme</p><div className="mt-3 grid grid-cols-2 gap-2">{["Focus Ring", "Ice Cube", "Bonfire", "Ocean", "Tree", "Hourglass", "Goal Meter"].map((theme) => <button type="button" key={theme} onClick={() => setSelectedTheme(theme)} aria-pressed={selectedTheme === theme} className={`flex min-h-12 items-center gap-2 rounded-sm border px-2 text-left text-[11px] transition-colors ${selectedTheme === theme ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:text-foreground"}`}><span className={`grid h-5 w-5 place-items-center rounded-full ${selectedTheme === theme ? "text-primary" : "text-muted-foreground"}`}>{selectedTheme === theme ? <Check className="h-3.5 w-3.5" /> : <TimerReset className="h-3.5 w-3.5" />}</span>{theme}</button>)}</div><p className="mt-4 text-[10px] text-muted-foreground">Selected: <span className="text-foreground">{selectedTheme}</span></p></div>
  </div>;
}

function MobileHTMLPreview({ feature, onUse }: { feature: "pdf" | "mindmaps"; onUse: (action: string) => void }) {
  if (feature === "pdf") return <div className="min-h-full bg-background text-foreground">
    <div className="flex h-12 items-center justify-between border-b hairline px-4 text-sm font-medium"><span>Documents</span><button type="button" aria-label="Upload PDF" onClick={() => onUse("Upload a PDF")} className="text-primary"><Upload className="h-4 w-4" /></button></div>
    <div className="p-4"><Button onClick={() => onUse("Upload a PDF")} className="h-10 w-full"><Upload className="mr-2 h-4 w-4" />Upload PDF</Button><div className="mt-4 rounded-md border hairline p-3"><p className="flex items-center gap-2 text-xs font-semibold"><FileText className="h-4 w-4 text-primary" /> Course document</p><p className="mt-2 text-[10px] text-muted-foreground">Reading view preview</p><div className="mt-5 space-y-2 rounded-sm bg-card p-3"><div className="h-2 w-2/3 rounded-full bg-muted"/><div className="h-1.5 w-full rounded-full bg-muted"/><div className="h-1.5 w-11/12 rounded-full bg-muted"/><div className="mt-3 rounded-sm bg-primary/10 p-2 text-[10px] leading-relaxed text-muted-foreground">Selected passage · Page reference</div></div></div><Button variant="outline" onClick={() => onUse("Ask a question about a PDF")} className="mt-3 h-10 w-full text-xs">Ask this document <MessageCircle className="ml-2 h-3.5 w-3.5"/></Button></div>
    <MobileNav active="pdf" />
  </div>;
  return <div className="min-h-full bg-background text-foreground">
    <div className="flex h-12 items-center justify-between border-b hairline px-4 text-sm font-medium"><span>Mind Maps</span><button type="button" aria-label="Create mind map" onClick={() => onUse("Create a mind map")} className="text-primary"><Plus className="h-4 w-4" /></button></div>
    <div className="p-4"><h3 className="font-display text-lg font-semibold">Balance Sheet</h3><p className="mt-1 text-xs text-muted-foreground">Concept map preview</p><div className="relative mt-6 grid min-h-[260px] place-items-center rounded-md border hairline bg-card/30"><svg viewBox="0 0 240 250" className="h-64 w-full" role="img" aria-label="Balance sheet mind map preview"><g fill="none" stroke="hsl(var(--border))" strokeWidth="1.5"><path d="M120 124 L60 55 M120 124 L60 124 M120 124 L60 193 M120 124 L185 80 M120 124 L185 168"/></g><rect x="80" y="108" width="80" height="32" rx="5" fill="hsl(var(--primary))"/><text x="120" y="128" textAnchor="middle" fill="hsl(var(--primary-foreground))" fontSize="8">Balance Sheet</text>{[[60,55,"Assets"],[60,124,"Liabilities"],[60,193,"Equity"],[185,80,"Ratios"],[185,168,"Cash flow"]].map(([x,y,l])=><g key={l as string}><rect x={Number(x)-28} y={Number(y)-11} width="56" height="22" rx="4" fill="hsl(var(--background))" stroke="hsl(var(--border))"/><text x={Number(x)} y={Number(y)+3} textAnchor="middle" fill="hsl(var(--foreground))" fontSize="7">{l as string}</text></g>)}</svg><button type="button" onClick={() => onUse("Open a mind map branch")} className="absolute bottom-2 right-2 rounded-sm border hairline bg-background p-2 text-primary" aria-label="Expand a mind map branch"><ArrowDownRight className="h-4 w-4" /></button></div><Button onClick={() => onUse("Create a mind map")} className="mt-4 h-10 w-full"><Plus className="mr-2 h-4 w-4"/>Create mind map</Button></div>
    <MobileNav active="mindmaps" />
  </div>;
}

function MobileNav({ active }: { active: FeatureKey }) {
  const nav = [{ key: "home", label: "Home", icon: Home }, { key: "ai", label: "Arth AI", icon: MessageCircle }, { key: "notes", label: "Notes", icon: NotebookPen }, { key: "timer", label: "Timer", icon: TimerReset }, { key: "home", label: "Arth ID", icon: BriefcaseBusiness }];
  return <div aria-hidden="true" className="mt-4 grid grid-cols-5 border-t hairline px-1 py-2">{nav.map((item, index) => { const Icon = item.icon; const selected = item.key === active && (active !== "home" || index === 0); return <span key={`${item.label}-${index}`} className={`flex flex-col items-center gap-1 text-[8px] ${selected ? "text-primary" : "text-muted-foreground"}`}><Icon className="h-4 w-4" />{item.label}</span>; })}</div>;
}

function MobilePreview({ feature, onUse }: { feature: FeatureKey; onUse: (action: string) => void }) {
  const screenshot = feature === "ai" ? arthAIImage : feature === "home" ? homeImage : feature === "notes" ? notesImage : feature === "timer" ? timerImage : null;
  const alt = feature === "ai" ? "Uploaded mobile Arth AI chat screen" : feature === "home" ? "Uploaded mobile Study Home screen" : feature === "notes" ? "Uploaded mobile Notes screen" : "Uploaded mobile Timer screen, including its focus themes";
  return <div className="mx-auto w-[min(100%,276px)] select-none md:hidden">
    <div className="rounded-[2.2rem] border border-border/80 bg-card p-2 shadow-[var(--shadow-elegant)]">
      <div className="overflow-y-auto overscroll-contain rounded-[1.75rem] border hairline bg-background [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ aspectRatio: "720 / 1397", maxHeight: "min(68dvh, 610px)" }}>
        {screenshot ? (
          <button type="button" onClick={() => onUse(`Use ${FEATURES.find((f) => f.key === feature)?.label}`)} className="block w-full cursor-pointer text-left focus-visible:outline-none" aria-label={`${alt}. Tap to use this feature`}>
            <img key={feature} src={screenshot.url} alt="" width={720} height={1397} loading="lazy" decoding="async" className="block h-auto w-full" draggable={false} />
          </button>
        ) : <MobileHTMLPreview feature={feature as "pdf" | "mindmaps"} onUse={onUse} />}
      </div>
    </div>
    <p className="mt-3 text-center text-[10px] text-muted-foreground">Mobile app preview · Select an action to continue</p>
  </div>;
}

export function CinematicShowcase() {
  const [active, setActive] = useState<FeatureKey>("ai");
  const [promptOpen, setPromptOpen] = useState(false);
  const [requestedAction, setRequestedAction] = useState("Use this feature");
  const reduceMotion = useReducedMotion();
  const isMobile = useIsMobile();
  const feature = FEATURES.find((item) => item.key === active) ?? FEATURES[0];
  const requestArthID = (action: string) => { setRequestedAction(action); setPromptOpen(true); };

  return <section id="experience" aria-labelledby="experience-heading" className="border-t hairline">
    <div className="container py-20 md:py-28">
      <header className="mx-auto max-w-3xl text-center">
        <p className="text-[10px] font-mono uppercase text-primary">Explore the Arth experience</p>
        <h2 id="experience-heading" className="mt-4 font-display text-3xl font-semibold text-balance sm:text-4xl md:text-5xl">Your learning space. Reimagined.</h2>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">One intelligent workspace for commerce students. Learn, organise, explore and move ahead with Arth AI.</p>
      </header>

      <div id="showcase-preview" role="tabpanel" aria-labelledby={`showcase-tab-${active}`} tabIndex={0} className="mx-auto mt-10 max-w-6xl outline-none focus-visible:ring-2 focus-visible:ring-ring md:mt-14">
        {isMobile ? <MobilePreview feature={active} onUse={requestArthID} /> : <DesktopPreview feature={active} onUse={requestArthID} onSelect={setActive} />}
      </div>

      <div className="mx-auto mt-8 max-w-5xl">
        <div className="mb-5 flex flex-col items-center text-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={feature.key} initial={reduceMotion ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -5 }} transition={{ duration: reduceMotion ? 0 : 0.18 }}>
              <p className="font-display text-lg font-semibold">{feature.label}</p>
              <p className="mt-1 text-xs text-muted-foreground">{feature.description}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <div role="tablist" aria-label="Explore product features" className="flex flex-wrap justify-center gap-2">
          {FEATURES.map((item) => {
            const Icon = item.icon;
            const isActive = item.key === active;
            const moveTab = (event: KeyboardEvent<HTMLButtonElement>) => {
              const currentIndex = FEATURES.findIndex((entry) => entry.key === active);
              const nextIndex = event.key === "ArrowRight" ? (currentIndex + 1) % FEATURES.length
                : event.key === "ArrowLeft" ? (currentIndex - 1 + FEATURES.length) % FEATURES.length
                  : event.key === "Home" ? 0 : event.key === "End" ? FEATURES.length - 1 : -1;
              if (nextIndex < 0) return;
              event.preventDefault();
              const nextFeature = FEATURES[nextIndex].key;
              setActive(nextFeature);
              requestAnimationFrame(() => document.getElementById(`showcase-tab-${nextFeature}`)?.focus());
            };
            return <Button key={item.key} type="button" role="tab" id={`showcase-tab-${item.key}`} aria-selected={isActive} aria-controls="showcase-preview" variant={isActive ? "default" : "outline"} size="sm" onClick={() => setActive(item.key)} onKeyDown={moveTab} className="h-9 gap-2 rounded-md px-3 text-xs" tabIndex={isActive ? 0 : -1}>
              <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />{item.shortLabel}
            </Button>;
          })}
        </div>
      </div>

      <footer className="mx-auto mt-16 max-w-3xl border-t hairline pt-10 text-center md:mt-20 md:pt-12">
        <p className="text-[10px] font-mono uppercase text-primary">Built for commerce students. Designed to help you think ahead.</p>
        <h3 className="mt-3 font-display text-2xl font-semibold md:text-3xl">Think Arth. Think Ahead.</h3>
        <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">Your personal commerce learning workspace starts with an Arth ID.</p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild className="h-11 w-full sm:w-auto"><Link to="/auth?mode=signup">Create your Arth ID <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
          <Button asChild variant="ghost" className="h-11 w-full sm:w-auto"><Link to="/auth">Already have an Arth ID? Sign in <ChevronRight className="ml-1 h-4 w-4" /></Link></Button>
        </div>
      </footer>
    </div>

    <Dialog open={promptOpen} onOpenChange={setPromptOpen}>
      <DialogContent className="max-w-md border hairline sm:rounded-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">{PROMPT_COPY.title}</DialogTitle>
          <DialogDescription className="leading-relaxed">{PROMPT_COPY.description}</DialogDescription>
        </DialogHeader>
        <p className="sr-only">Requested: {requestedAction}</p>
        <DialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
          <Button asChild className="w-full"><Link to="/auth?mode=signup">Create your Arth ID <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
          <Button asChild variant="ghost" className="w-full"><Link to="/auth">Already have an Arth ID? Sign in <ChevronRight className="ml-1 h-4 w-4" /></Link></Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </section>;
}