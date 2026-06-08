import { LegalLayout, Section } from "@/components/LegalLayout";

export default function Privacy() {
  return (
    <LegalLayout eyebrow="Legal" title="Privacy Policy" updated="June 2026">
      <Section title="Our approach">
        <p>Arth Minds is committed to protecting your privacy. This policy explains what we collect, how we use it, and the rights available to you under India's Digital Personal Data Protection Act, 2023 (DPDP Act).</p>
      </Section>

      <Section title="Information we collect">
        <p>Account details you provide (name, email, Arth ID, academic context), content you create within the platform, and basic device and usage information needed to operate the service.</p>
      </Section>

      <Section title="How we use information">
        <p>To provide and improve Arth A.I, personalize your workspace, secure the platform, communicate service updates, and meet legal obligations.</p>
      </Section>

      <Section title="AI training and your content">
        <p>Private user content is not used to train AI systems without explicit user consent.</p>
        <p>You can choose to contribute anonymized data to improve Arth A.I from your Settings. This option is off by default.</p>
      </Section>

      <Section title="Your rights under the DPDP Act">
        <ul className="list-disc pl-6 space-y-1">
          <li>Right to access your personal data</li>
          <li>Right to correct inaccurate data</li>
          <li>Right to delete your data</li>
          <li>Right to withdraw consent at any time</li>
          <li>Right to export your data</li>
          <li>Right to lodge privacy complaints with the appropriate authority</li>
        </ul>
        <p>To exercise any of these rights, contact <a className="underline underline-offset-4 hover:text-foreground" href="mailto:arthai.site@gmail.com">arthai.site@gmail.com</a>.</p>
      </Section>

      <Section title="Minors">
        <p>For users below the age required under applicable law, parental or guardian consent may be required before accessing certain features.</p>
      </Section>

      <Section title="Sharing">
        <p>We do not sell personal information. We share data only with trusted service providers under appropriate safeguards, or when required by law.</p>
      </Section>

      <Section title="Retention">
        <p>We retain personal data only as long as needed to provide the service or as required by law. You may request deletion at any time.</p>
      </Section>

      <Section title="Security">
        <p>We use reasonable technical and organizational safeguards to protect your data. See our <a href="/legal/trust" className="underline underline-offset-4 hover:text-foreground">Trust &amp; Safety</a> page for details.</p>
      </Section>

      <Section title="Contact">
        <p>Privacy questions or complaints: <a className="underline underline-offset-4 hover:text-foreground" href="mailto:arthai.site@gmail.com">arthai.site@gmail.com</a>.</p>
      </Section>
    </LegalLayout>
  );
}