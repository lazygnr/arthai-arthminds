import { useState } from "react";
import { Link2, Share2, Check } from "lucide-react";
import { toast } from "sonner";

export function ArticleShare({ title, description }: { title: string; description: string }) {
  const [copied, setCopied] = useState(false);

  const url = typeof window !== "undefined" ? window.location.href : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link");
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: description, url });
      } catch {
        /* dismissed */
      }
    } else {
      copy();
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={copy}
        className="inline-flex items-center gap-2 rounded-full border hairline px-3.5 py-1.5 text-xs font-mono uppercase tracking-widest text-muted-foreground transition-fast hover:text-foreground hover:border-primary/40"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-primary" strokeWidth={1.75} /> : <Link2 className="h-3.5 w-3.5" strokeWidth={1.75} />}
        {copied ? "Copied" : "Copy link"}
      </button>
      <button
        type="button"
        onClick={share}
        className="inline-flex items-center gap-2 rounded-full border hairline px-3.5 py-1.5 text-xs font-mono uppercase tracking-widest text-muted-foreground transition-fast hover:text-foreground hover:border-primary/40"
      >
        <Share2 className="h-3.5 w-3.5" strokeWidth={1.75} />
        Share
      </button>
    </div>
  );
}