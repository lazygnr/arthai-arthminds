import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Briefcase, Calculator, Compass, FileText, Loader2, MessageSquare, Save, Sparkles } from "lucide-react";

type Track = {
  id: string;
  name: string;
  tagline: string;
  duration: string;
  stages: { title: string; detail: string }[];
  skills: string[];
};

const TRACKS: Track[] = [
  {
    id: "ca",
    name: "Chartered Accountant (CA)",
    tagline: "Audit, taxation and assurance with ICAI.",
    duration: "4 to 5 years after class 12",
    stages: [
      { title: "Foundation", detail: "Register with ICAI, clear Accounting, Business Laws, Quantitative Aptitude and Economics." },
      { title: "Intermediate", detail: "Two groups covering Advanced Accounting, Taxation, Cost, Audit and Law." },
      { title: "Articleship", detail: "Two years of practical training with a practising firm. Build audit and tax exposure." },
      { title: "Final", detail: "Financial Reporting, Strategic Financial Management, Direct and Indirect Tax laws." },
      { title: "Membership", detail: "Apply for ICAI membership, then choose practice, industry or consulting." },
    ],
    skills: ["Ind AS", "GST", "Income Tax", "Audit documentation", "Excel modelling", "Tally and SAP basics"],
  },
  {
    id: "cma",
    name: "Cost and Management Accountant (CMA)",
    tagline: "Costing, pricing and performance management.",
    duration: "3 to 4 years",
    stages: [
      { title: "Foundation", detail: "Accounting fundamentals, laws, economics and business maths." },
      { title: "Intermediate", detail: "Cost accounting, direct and indirect tax, operations management." },
      { title: "Practical training", detail: "15 months of training in industry or with a practising CMA." },
      { title: "Final", detail: "Strategic cost management, corporate finance, performance evaluation." },
    ],
    skills: ["Standard costing", "Budgeting", "Variance analysis", "Power BI", "SAP CO"],
  },
  {
    id: "cs",
    name: "Company Secretary (CS)",
    tagline: "Corporate governance and compliance.",
    duration: "3 to 4 years",
    stages: [
      { title: "CSEET", detail: "Entrance test on business communication, legal aptitude, economics and current affairs." },
      { title: "Executive", detail: "Company law, securities law, tax laws and setting up of business." },
      { title: "Professional", detail: "Governance, secretarial audit, drafting, resolution of corporate disputes." },
      { title: "Training", detail: "21 months practical training, then ICSI membership." },
    ],
    skills: ["Companies Act 2013", "SEBI LODR", "Board minutes drafting", "ROC filings", "MCA portal"],
  },
  {
    id: "finance",
    name: "Investment Banking and Corporate Finance",
    tagline: "Valuation, deals and capital markets.",
    duration: "2 to 4 years of focused prep",
    stages: [
      { title: "Core base", detail: "Strong accounting, three statement linkage and time value of money." },
      { title: "Modelling", detail: "Build DCF, comparable companies and precedent transaction models from scratch." },
      { title: "Credential", detail: "CFA Level 1 or an NISM certification adds screening weight." },
      { title: "Experience", detail: "Internships in equity research, boutique IB or an FP&A team." },
    ],
    skills: ["Excel and PowerPoint", "DCF and LBO", "Equity research writing", "Python basics", "Bloomberg or Screener"],
  },
  {
    id: "analytics",
    name: "Business and Data Analytics",
    tagline: "Turning commerce knowledge into decisions.",
    duration: "12 to 24 months",
    stages: [
      { title: "Spreadsheet mastery", detail: "Advanced Excel, pivot tables, lookup functions, dashboards." },
      { title: "SQL", detail: "Joins, aggregations, window functions on real business datasets." },
      { title: "Visualisation", detail: "Power BI or Tableau. Build three portfolio dashboards." },
      { title: "Python", detail: "pandas for cleaning and analysis, basic statistics." },
      { title: "Portfolio", detail: "Publish case studies on retail sales, GST filings or stock data." },
    ],
    skills: ["Excel", "SQL", "Power BI", "pandas", "Storytelling with data"],
  },
  {
    id: "banking",
    name: "Banking and Government Exams",
    tagline: "IBPS, SBI, RBI Grade B and beyond.",
    duration: "12 to 18 months",
    stages: [
      { title: "Prelims base", detail: "Quantitative aptitude, reasoning and English, daily timed practice." },
      { title: "Mains depth", detail: "Banking awareness, economy, finance and management for RBI Grade B." },
      { title: "Current affairs", detail: "Six months of monthly compilations plus RBI and SEBI circulars." },
      { title: "Interview", detail: "Mock panels, economy opinions, clarity on your commerce background." },
    ],
    skills: ["Speed maths", "Banking awareness", "Indian economy", "Descriptive writing"],
  },
];

const PLAN_KEY = "arth.career.plan";
const TRACK_KEY = "arth.career.track";

function inr(n: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Math.round(n));
}

function Calculators() {
  const [sipAmt, setSipAmt] = useState(5000);
  const [sipRate, setSipRate] = useState(12);
  const [sipYears, setSipYears] = useState(10);
  const [loan, setLoan] = useState(500000);
  const [loanRate, setLoanRate] = useState(9);
  const [loanYears, setLoanYears] = useState(5);

  const sip = useMemo(() => {
    const i = sipRate / 100 / 12;
    const n = sipYears * 12;
    const fv = i === 0 ? sipAmt * n : sipAmt * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
    return { fv, invested: sipAmt * n };
  }, [sipAmt, sipRate, sipYears]);

  const emi = useMemo(() => {
    const i = loanRate / 100 / 12;
    const n = loanYears * 12;
    const e = i === 0 ? loan / n : (loan * i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1);
    return { emi: e, total: e * n, interest: e * n - loan };
  }, [loan, loanRate, loanYears]);

  const field = (label: string, value: number, set: (n: number) => void, suffix?: string) => (
    <label className="block">
      <span className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</span>
      <div className="flex items-center gap-2 mt-1">
        <Input type="number" value={value} onChange={(e) => set(Number(e.target.value) || 0)} className="h-9" />
        {suffix && <span className="text-xs text-muted-foreground w-10">{suffix}</span>}
      </div>
    </label>
  );

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-xl border border-border/60 bg-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Calculator className="h-4 w-4 text-primary" strokeWidth={1.75} />
          <h3 className="font-medium text-sm">SIP growth</h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {field("Monthly", sipAmt, setSipAmt, "INR")}
          {field("Return", sipRate, setSipRate, "% p.a.")}
          {field("Years", sipYears, setSipYears, "yrs")}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div><div className="text-muted-foreground text-xs">Invested</div><div className="font-mono">₹{inr(sip.invested)}</div></div>
          <div><div className="text-muted-foreground text-xs">Future value</div><div className="font-mono text-primary">₹{inr(sip.fv)}</div></div>
        </div>
      </div>

      <div className="rounded-xl border border-border/60 bg-card p-5">
        <div className="flex items-center gap-2 mb-4">
          <Calculator className="h-4 w-4 text-primary" strokeWidth={1.75} />
          <h3 className="font-medium text-sm">Loan EMI</h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {field("Principal", loan, setLoan, "INR")}
          {field("Rate", loanRate, setLoanRate, "% p.a.")}
          {field("Tenure", loanYears, setLoanYears, "yrs")}
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
          <div><div className="text-muted-foreground text-xs">EMI</div><div className="font-mono text-primary">₹{inr(emi.emi)}</div></div>
          <div><div className="text-muted-foreground text-xs">Interest</div><div className="font-mono">₹{inr(emi.interest)}</div></div>
          <div><div className="text-muted-foreground text-xs">Total</div><div className="font-mono">₹{inr(emi.total)}</div></div>
        </div>
      </div>
    </div>
  );
}

export default function CareerHub() {
  const { user, profile } = useAuth();
  const [trackId, setTrackId] = useState<string>(() => localStorage.getItem(TRACK_KEY) || TRACKS[0].id);
  const [plan, setPlan] = useState<string>(() => localStorage.getItem(PLAN_KEY) || "");
  const [busy, setBusy] = useState(false);
  const track = TRACKS.find((t) => t.id === trackId) || TRACKS[0];

  const selectTrack = (id: string) => {
    setTrackId(id);
    localStorage.setItem(TRACK_KEY, id);
  };

  const buildPlan = async () => {
    setBusy(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({
          stream: false,
          profile,
          messages: [
            {
              role: "user",
              content: `Build a personalised 6 month career plan for the ${track.name} track.
Student context: degree ${profile?.degree || "not shared"}, semester ${profile?.semester || "not shared"}, goal ${profile?.career_goal || track.name}.
Return markdown with: a short reality check, a month by month plan (Month 1 to Month 6) with weekly study hours, the exact skills and exams to target, three portfolio or practical projects, and a list of Indian resources. Keep it concrete and free of filler. Do not use em dashes.`,
            },
          ],
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 402) throw new Error("AI credits are used up. Add credits to continue.");
        if (res.status === 429) throw new Error("Arth is busy right now. Try again in a moment.");
        throw new Error(typeof json.error === "string" ? json.error : "Arth couldn't build the plan.");
      }
      const text: string = json?.choices?.[0]?.message?.content || "";
      if (!text) throw new Error("Arth returned an empty plan. Try again.");
      setPlan(text);
      localStorage.setItem(PLAN_KEY, text);
      toast.success("Your plan is ready");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const saveToNotes = async () => {
    if (!user || !plan) return;
    const { error } = await supabase.from("notes").insert({
      user_id: user.id,
      title: `Career plan: ${track.name}`,
      content: plan,
      subject: "Career",
    });
    if (error) toast.error("Couldn't save to Notes");
    else toast.success("Saved to Arth Notes");
  };

  return (
    <div className="container max-w-5xl py-8 space-y-10">
      <header className="space-y-2">
        <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted-foreground font-mono">
          <Briefcase className="h-3.5 w-3.5" strokeWidth={1.75} /> Career Hub
        </div>
        <h1 className="font-display text-3xl font-semibold">Choose a path, then work it week by week</h1>
        <p className="text-muted-foreground max-w-2xl">
          Real commerce career tracks with stages, skills and timelines. Pick one and Arth turns it into a six month plan
          shaped around your degree and goal.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-sm font-medium flex items-center gap-2">
          <Compass className="h-4 w-4 text-primary" strokeWidth={1.75} /> Tracks
        </h2>
        <div className="flex flex-wrap gap-2">
          {TRACKS.map((t) => (
            <button
              key={t.id}
              onClick={() => selectTrack(t.id)}
              className={`rounded-full border px-3.5 py-1.5 text-[13px] transition-colors ${
                t.id === track.id
                  ? "border-primary/60 bg-primary/10 text-primary"
                  : "border-border/60 text-muted-foreground hover:text-foreground hover:bg-muted/40"
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-border/60 bg-card p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="font-display text-xl font-semibold">{track.name}</h3>
              <p className="text-sm text-muted-foreground">{track.tagline}</p>
            </div>
            <span className="text-xs font-mono text-muted-foreground">{track.duration}</span>
          </div>

          <ol className="mt-6 space-y-4">
            {track.stages.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-border/60 text-xs font-mono">
                  {i + 1}
                </div>
                <div>
                  <div className="text-sm font-medium">{s.title}</div>
                  <p className="text-sm text-muted-foreground">{s.detail}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-6 flex flex-wrap gap-1.5">
            {track.skills.map((s) => (
              <span key={s} className="rounded-md bg-muted/60 px-2 py-1 text-[11px] text-muted-foreground">{s}</span>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <Button onClick={buildPlan} disabled={busy} size="sm">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {busy ? "Building your plan" : "Build my 6 month plan"}
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to={`/app/ai?q=${encodeURIComponent(`Help me prepare for ${track.name}`)}`}>Ask Arth about this path</Link>
            </Button>
          </div>
        </div>
      </section>

      {plan && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium">Your plan</h2>
            <Button variant="ghost" size="sm" onClick={saveToNotes}>
              <Save className="h-4 w-4" /> Save to Notes
            </Button>
          </div>
          <article className="rounded-2xl border border-border/60 bg-card p-6 whitespace-pre-wrap text-[15px] leading-7">
            {plan}
          </article>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-sm font-medium">Career tools</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { to: "/app/career/jobs", icon: Briefcase, title: "Jobs and vacancies", desc: "Official portals for banking, government and professional placements." },
            { to: "/app/career/resume", icon: FileText, title: "Resume builder", desc: "Draft a clean resume, preview it and print to PDF." },
            { to: "/app/career/interview", icon: MessageSquare, title: "Interview prep", desc: "Likely questions, answer frameworks and feedback." },
          ].map((c) => (
            <Link key={c.to} to={c.to} className="group rounded-2xl border border-border/60 bg-card p-5 transition-colors hover:border-primary/40">
              <c.icon className="h-5 w-5 text-primary" />
              <div className="mt-3 text-sm font-medium group-hover:text-primary">{c.title}</div>
              <p className="mt-1 text-xs text-muted-foreground">{c.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-medium">Finance calculators</h2>
        <Calculators />
      </section>
    </div>
  );
}
