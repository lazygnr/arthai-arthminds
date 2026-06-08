import { LegalLayout, Section } from "@/components/LegalLayout";
import { Button } from "@/components/ui/button";

export default function Cookies() {
  return (
    <LegalLayout eyebrow="Legal" title="Cookie Policy" updated="June 2026">
      <Section title="What are cookies">
        <p>Cookies are small files stored on your device that help websites function and remember your preferences. Arth A.I uses cookies and similar technologies for the purposes below.</p>
      </Section>

      <Section title="Types of cookies we use">
        <ul className="list-disc pl-6 space-y-2">
          <li><strong className="text-foreground">Essential cookies</strong> — required for sign in, security, and core platform features.</li>
          <li><strong className="text-foreground">Preference cookies</strong> — remember settings like theme and language.</li>
          <li><strong className="text-foreground">Analytics cookies</strong> — help us understand usage patterns and improve Arth.</li>
          <li><strong className="text-foreground">Optional marketing cookies</strong> — personalize messaging across our channels.</li>
        </ul>
      </Section>

      <Section title="Managing your preferences">
        <p>You can change your cookie preferences at any time. Essential cookies cannot be disabled because the platform cannot function without them.</p>
        <Button onClick={() => window.dispatchEvent(new Event("arth:open-cookies"))} className="bg-primary text-primary-foreground hover:bg-primary/90 mt-2">
          Manage cookie preferences
        </Button>
      </Section>

      <Section title="Third-party cookies">
        <p>Some features rely on trusted third parties. Those providers may set their own cookies in line with their privacy practices.</p>
      </Section>

      <Section title="Contact">
        <p>Questions? Write to <a className="underline underline-offset-4 hover:text-foreground" href="mailto:arthai.site@gmail.com">arthai.site@gmail.com</a>.</p>
      </Section>
    </LegalLayout>
  );
}