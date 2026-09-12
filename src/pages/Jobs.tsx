import { Link } from "react-router-dom";
import { Briefcase, Building2, ExternalLink, GraduationCap, Landmark, Sparkles } from "lucide-react";

type Portal = {
  name: string;
  detail: string;
  url: string;
  hint?: string;
};

type Group = { title: string; icon: typeof Landmark; portals: Portal[] };

const GROUPS: Group[] = [
  {
    title: "Banking and Government Exams",
    icon: Landmark,
    portals: [
      { name: "IBPS", detail: "Bank PO, Clerk and Specialist Officer notifications.", url: "https://www.ibps.in", hint: "Registrations usually open twice a year" },
      { name: "SSC", detail: "CGL and CHSL for income tax, audit and accounts posts.", url: "https://ssc.gov.in" },
      { name: "RBI Opportunities", detail: "Grade B officer and assistant vacancies.", url: "https://www.rbi.org.in/Scripts/bs_viewcontent.aspx?Id=2009" },
      { name: "SEBI Careers", detail: "Grade A officer recruitment for securities markets.", url: "https://www.sebi.gov.in/sebiweb/other/OtherAction.do?doCareer=yes" },
      { name: "UPSC", detail: "Civil services and commerce-relevant services.", url: "https://upsc.gov.in" },
    ],
  },
  {
    title: "Professional Body Placements",
    icon: GraduationCap,
    portals: [
      { name: "ICAI Placements (CMI&B)", detail: "Articleship and campus placement for CA students.", url: "https://cmib.icai.org" },
      { name: "ICSI Career Opportunities", detail: "CS training and placement notices.", url: "https://www.icsi.edu/placement" },
      { name: "ICMAI Placement", detail: "CMA campus and industry placements.", url: "https://icmai.in/icmai/placement/index.php" },
    ],
  },
  {
    title: "Private Sector Search",
    icon: Building2,
    portals: [
      { name: "Naukri: Fresher Commerce Roles", detail: "Accounts, audit, tax and finance analyst openings.", url: "https://www.naukri.com/fresher-commerce-jobs" },
      { name: "LinkedIn: Finance Internships India", detail: "Internships at banks, funds and startups.", url: "https://www.linkedin.com/jobs/search?keywords=finance%20intern&location=India" },
      { name: "Internshala: Commerce", detail: "Short internships in accounting, GST and research.", url: "https://internshala.com/internships/commerce-internship" },
    ],
  },
];

export default function Jobs() {
  return (
    <div className="mx-auto max-w-3xl space-y-10 px-4 py-10">
      <header className="space-y-2">
        <h1 className="flex items-center gap-3 text-2xl font-semibold text-foreground">
          <Briefcase className="h-6 w-6 text-primary" /> Jobs and Vacancy Tracker
        </h1>
        <p className="text-sm text-muted-foreground">
          Official portals for commerce careers in India. Arth links you to the source of truth instead of listing copied vacancies that go stale. Check each portal for live notifications and deadlines.
        </p>
      </header>

      {GROUPS.map((g) => (
        <section key={g.title} className="space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            <g.icon className="h-4 w-4" /> {g.title}
          </h2>
          <div className="space-y-2">
            {g.portals.map((p) => (
              <a
                key={p.name}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start justify-between gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
              >
                <div>
                  <p className="font-medium text-foreground group-hover:text-primary">{p.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{p.detail}</p>
                  {p.hint && <p className="mt-1 text-xs text-primary/80">{p.hint}</p>}
                </div>
                <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary" />
              </a>
            ))}
          </div>
        </section>
      ))}

      <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm">
        <p className="flex items-center gap-2 font-medium text-foreground">
          <Sparkles className="h-4 w-4 text-primary" /> Not sure where to start?
        </p>
        <p className="mt-1 text-muted-foreground">
          Ask Arth to compare exam timelines, eligibility and prep plans for your degree and semester.
        </p>
        <Link
          to={`/app/ai?q=${encodeURIComponent("Compare IBPS PO, SSC CGL and RBI Grade B for a B.Com student: eligibility, exam timeline and a 3 month prep plan")}`}
          className="mt-2 inline-block font-medium text-primary hover:underline"
        >
          Ask Arth for a comparison
        </Link>
      </div>
    </div>
  );
}
