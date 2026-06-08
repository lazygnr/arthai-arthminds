import { LegalLayout, Section } from "@/components/LegalLayout";

export default function Terms() {
  return (
    <LegalLayout eyebrow="Legal" title="Terms of Use" updated="June 2026">
      <Section title="Welcome to Arth A.I">
        <p>These Terms govern your use of Arth A.I, a personal intelligence platform operated by Arth Minds. By creating an Arth ID or using the platform, you agree to these Terms.</p>
      </Section>

      <Section title="Your account">
        <p>You must provide accurate information when creating an account and keep your credentials confidential. You are responsible for activity that occurs under your account.</p>
        <p><strong className="text-foreground">Account security.</strong> Users are responsible for maintaining account security. Arth Minds implements reasonable technical and organizational safeguards but cannot guarantee complete protection against unauthorized access.</p>
      </Section>

      <Section title="Acceptable use">
        <p>Use Arth A.I lawfully and respectfully. Do not misuse the platform, attempt to access it through unauthorized means, or interfere with other users. Detailed conduct rules are in our Community Guidelines.</p>
      </Section>

      <Section title="AI features and limitations">
        <p>Arth A.I utilizes artificial intelligence systems and third-party AI technologies to assist users with educational content, productivity tools, document analysis, and career guidance.</p>
        <p>AI-generated content may contain inaccuracies, omissions, outdated information, or incorrect interpretations. Users should independently verify important information before relying on it.</p>
        <p>Arth A.I does not provide legal, financial, tax, accounting, medical, investment, or professional advice.</p>
      </Section>

      <Section title="Educational use">
        <p>Arth A.I is designed to support learning and educational exploration. The platform does not guarantee examination results, academic performance, admissions outcomes, certifications, employment opportunities, or career advancement.</p>
      </Section>

      <Section title="Career guidance">
        <p>Career recommendations, internships, job alerts, salary information, and educational pathways are provided for informational purposes only and should not be considered professional career advice.</p>
      </Section>

      <Section title="News and third-party content">
        <p>News articles, business updates, market information, and financial news displayed on the platform are sourced from third-party providers. Arth Minds does not guarantee the completeness, accuracy, or timeliness of such content.</p>
      </Section>

      <Section title="Minors">
        <p>For users below the age required under applicable law, parental or guardian consent may be required before accessing certain features.</p>
      </Section>

      <Section title="Intellectual property">
        <p>The Arth A.I name, brand, interface, and original content are owned by Arth Minds. You retain ownership of the content you create. By posting content publicly within the platform, you grant us a limited license to display it.</p>
      </Section>

      <Section title="Termination">
        <p>You may close your account at any time. We may suspend or terminate access where these Terms or our Community Guidelines are violated.</p>
      </Section>

      <Section title="Changes">
        <p>We may update these Terms to reflect changes in the platform or applicable law. Material changes will be communicated through the platform.</p>
      </Section>

      <Section title="Contact">
        <p>Questions about these Terms? Write to <a className="underline underline-offset-4 hover:text-foreground" href="mailto:arthai.site@gmail.com">arthai.site@gmail.com</a>.</p>
      </Section>
    </LegalLayout>
  );
}