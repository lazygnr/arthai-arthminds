import { LegalLayout, Section } from "@/components/LegalLayout";
import { ShieldCheck, Lock, Sparkles, Users } from "lucide-react";

const badges = [
  { icon: Users, label: "Student First" },
  { icon: Lock, label: "Privacy Focused" },
  { icon: ShieldCheck, label: "Secure By Design" },
  { icon: Sparkles, label: "Transparent AI" },
];

export default function Trust() {
  return (
    <LegalLayout eyebrow="Trust Center" title="Trust & Safety" updated="June 2026">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 not-prose mb-4">
        {badges.map((b) => (
          <div key={b.label} className="rounded-xl border hairline bg-card/40 p-4 flex flex-col items-start gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/15 text-primary">
              <b.icon className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div className="text-xs font-mono uppercase tracking-wider text-foreground/90">{b.label}</div>
          </div>
        ))}
      </div>

      <Section title="Privacy & Data Protection">
        <p>We collect only what we need to run Arth A.I. You can access, correct, export, or delete your data at any time, in line with India's DPDP Act, 2023. Read our <a href="/legal/privacy" className="underline underline-offset-4 hover:text-foreground">Privacy Policy</a>.</p>
      </Section>

      <Section title="Security Practices">
        <p>Arth Minds applies reasonable technical and organizational safeguards including encryption in transit, role-based access controls, audit logging, and regular review. No system is perfectly secure, so we pair these controls with clear incident response and user education.</p>
      </Section>

      <Section title="AI Transparency">
        <p>Arth A.I utilizes artificial intelligence systems and third-party AI technologies. AI-generated content may contain inaccuracies, omissions, outdated information, or incorrect interpretations. Always verify important information independently.</p>
        <p>Arth A.I does not provide legal, financial, tax, accounting, medical, investment, or professional advice.</p>
      </Section>

      <Section title="Responsible AI Usage">
        <p>Private user content is not used to train AI systems without explicit user consent. You can optionally contribute anonymized data to improve Arth A.I from your Settings; this option is off by default.</p>
      </Section>

      <Section title="Community Standards">
        <p>Arth A.I is a respectful, student-first space. Our <a href="/legal/community" className="underline underline-offset-4 hover:text-foreground">Community Guidelines</a> describe expected behavior and enforcement.</p>
      </Section>

      <Section title="Contact & Support">
        <p>Trust, safety, or privacy concerns: <a className="underline underline-offset-4 hover:text-foreground" href="mailto:arthai.site@gmail.com">arthai.site@gmail.com</a>.</p>
      </Section>
    </LegalLayout>
  );
}