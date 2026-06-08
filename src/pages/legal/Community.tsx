import { LegalLayout, Section } from "@/components/LegalLayout";

export default function Community() {
  return (
    <LegalLayout eyebrow="Legal" title="Community Guidelines" updated="June 2026">
      <Section title="Our commitment">
        <p>Arth A.I is built for ambitious commerce students. These guidelines keep the platform safe, respectful, and useful for everyone.</p>
      </Section>

      <Section title="What we expect">
        <ul className="list-disc pl-6 space-y-1">
          <li>Respectful communication</li>
          <li>No harassment of any kind</li>
          <li>No hate speech or discrimination</li>
          <li>No impersonation of others or of Arth Minds</li>
          <li>No spam, scams, or deceptive promotion</li>
          <li>No promotion of academic fraud or cheating</li>
          <li>No malicious file uploads, malware, or exploits</li>
          <li>No copyright infringement</li>
        </ul>
      </Section>

      <Section title="Enforcement">
        <p>If these guidelines are violated, we may take one or more of the following actions:</p>
        <ul className="list-disc pl-6 space-y-1">
          <li>Warning</li>
          <li>Temporary restriction</li>
          <li>Suspension</li>
          <li>Permanent ban</li>
        </ul>
        <p>Severity is judged in context. Serious violations may result in immediate suspension or termination.</p>
      </Section>

      <Section title="Reporting">
        <p>To report a concern, email <a className="underline underline-offset-4 hover:text-foreground" href="mailto:arthai.site@gmail.com">arthai.site@gmail.com</a>. Reports are reviewed confidentially.</p>
      </Section>
    </LegalLayout>
  );
}