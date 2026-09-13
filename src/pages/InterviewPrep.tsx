import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, MessageSquare, Save, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";

const ROLES = [
  "Articleship Trainee (CA)",
  "Bank PO (IBPS)",
  "Equity Research Intern",
  "Audit Associate",
  "Tax Consultant",
  "Financial Analyst",
];

async function callChat(messages: { role: string; content: string }[]): Promise<string> {
  const { data: { session } } = await supabase.auth.getSession();
  const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
    },
    body: JSON.stringify({ messages, stream: false }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 402) throw new Error("AI credits are used up. Add credits in workspace settings to continue.");
    if (res.status === 429) throw new Error("Arth is busy right now. Please try again in a moment.");
    throw new Error(typeof json.error === "string" ? json.error : "Arth could not respond. Try again.");
  }
  return json.choices?.[0]?.message?.content ?? "";
}

export default function InterviewPrep() {
  const { user } = useAuth();
  const [role, setRole] = useState(ROLES[0]);
  const [company, setCompany] = useState("");
  const [questions, setQuestions] = useState("");
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState<"questions" | "feedback" | null>(null);

  const generate = async () => {
    setBusy("questions");
    setQuestions("");
    setFeedback("");
    try {
      const text = await callChat([
        {
          role: "user",
          content: `Generate an interview preparation sheet for the role of ${role}${company ? ` at ${company}` : ""} in India. Use markdown with two sections: "## Questions" with 8 numbered likely interview questions (mix of technical commerce topics and HR), and "## Answer Frameworks" with a 2 to 3 line guidance on structuring an answer for each. Be specific to the role and Indian context.`,
        },
      ]);
      setQuestions(text || "No questions returned. Try again.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(null);
    }
  };

  const getFeedback = async () => {
    if (!answer.trim()) { toast.error("Write a practice answer first."); return; }
    setBusy("feedback");
    setFeedback("");
    try {
      const text = await callChat([
        { role: "user", content: `Interview prep for ${role}.\n\n${questions}\n\nNow act as a strict but encouraging interviewer.` },
        { role: "assistant", content: "Understood. Share your practice answer and I will review it." },
        { role: "user", content: `Here is my practice answer:\n\n${answer}\n\nGive feedback in markdown: "## Strengths" (bullets), "## Gaps" (bullets), and "## Improved Version" (a rewritten answer I can learn from). Keep it concise.` },
      ]);
      setFeedback(text || "No feedback returned. Try again.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(null);
    }
  };

  const saveToNotes = async () => {
    if (!user || !questions) return;
    const content = `${questions}\n\n${feedback ? `## Practice Answer\n\n${answer}\n\n${feedback}` : ""}`.trim();
    const { error } = await supabase.from("notes").insert({
      user_id: user.id,
      title: `Interview prep: ${role}${company ? ` at ${company}` : ""}`,
      content,
      subject: "Career",
    });
    if (error) { toast.error("Could not save to Notes."); return; }
    toast.success("Saved to Arth Notes.");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-10">
      <header className="space-y-2">
        <h1 className="flex items-center gap-3 text-2xl font-semibold text-foreground">
          <MessageSquare className="h-6 w-6 text-primary" /> Interview Preparation
        </h1>
        <p className="text-sm text-muted-foreground">
          Generate likely questions for your target role, practise an answer, and get structured feedback.
        </p>
      </header>

      <section className="space-y-3 rounded-xl border border-border bg-card p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Target role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground"
            >
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-muted-foreground">Company (optional)</label>
            <Input placeholder="For example: Deloitte, SBI" value={company} onChange={(e) => setCompany(e.target.value)} />
          </div>
        </div>
        <Button onClick={generate} disabled={busy !== null}>
          {busy === "questions" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
          Generate questions
        </Button>
      </section>

      {questions && (
        <article className="prose prose-invert max-w-none rounded-xl border border-border bg-card p-5 text-sm">
          <ReactMarkdown>{questions}</ReactMarkdown>
        </article>
      )}

      {questions && (
        <section className="space-y-3 rounded-xl border border-border bg-card p-4">
          <h2 className="text-sm font-semibold text-foreground">Practice answer</h2>
          <Textarea
            placeholder="Pick one question above and write your answer here..."
            rows={6}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={getFeedback} disabled={busy !== null}>
              {busy === "feedback" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
              Get feedback
            </Button>
            <Button variant="outline" onClick={saveToNotes}>
              <Save className="mr-2 h-4 w-4" /> Save to Notes
            </Button>
          </div>
          {feedback && (
            <article className="prose prose-invert max-w-none rounded-lg border border-border bg-background p-4 text-sm">
              <ReactMarkdown>{feedback}</ReactMarkdown>
            </article>
          )}
        </section>
      )}
    </div>
  );
}
