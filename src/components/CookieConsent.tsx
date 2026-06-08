import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Cookie, X } from "lucide-react";

type Prefs = {
  essential: true;
  preferences: boolean;
  analytics: boolean;
  marketing: boolean;
  decidedAt: string;
};

const KEY = "arth.cookie.prefs.v1";

export function getCookiePrefs(): Prefs | null {
  try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) as Prefs : null; } catch { return null; }
}

export function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [customize, setCustomize] = useState(false);
  const [prefs, setPrefs] = useState({ preferences: true, analytics: false, marketing: false });

  useEffect(() => {
    if (!getCookiePrefs()) setOpen(true);
    const handler = () => { setOpen(true); setCustomize(true); };
    window.addEventListener("arth:open-cookies", handler);
    return () => window.removeEventListener("arth:open-cookies", handler);
  }, []);

  const save = (p: { preferences: boolean; analytics: boolean; marketing: boolean }) => {
    const out: Prefs = { essential: true, ...p, decidedAt: new Date().toISOString() };
    localStorage.setItem(KEY, JSON.stringify(out));
    setOpen(false); setCustomize(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] p-3 sm:p-5 pointer-events-none">
      <div className="pointer-events-auto mx-auto max-w-3xl rounded-2xl border hairline bg-card/95 backdrop-blur-xl shadow-[var(--shadow-elegant)] overflow-hidden">
        <div className="p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary/15 text-primary shrink-0">
              <Cookie className="h-4 w-4" strokeWidth={1.75} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display font-semibold text-foreground">Cookies on Arth A.I</p>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                We use essential cookies to run Arth. With your permission, we also use preference, analytics, and marketing cookies to improve your experience. Read our <Link to="/legal/cookies" className="underline underline-offset-4 hover:text-foreground">Cookie Policy</Link>.
              </p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Dismiss" className="text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
          </div>

          {customize && (
            <div className="mt-5 rounded-xl border hairline divide-y divide-border/60">
              {[
                { k: "essential", label: "Essential", desc: "Required for sign in and core features.", locked: true },
                { k: "preferences", label: "Preferences", desc: "Remember settings like theme and language." },
                { k: "analytics", label: "Analytics", desc: "Help us understand and improve Arth." },
                { k: "marketing", label: "Marketing", desc: "Personalize messaging across our channels." },
              ].map((row) => (
                <div key={row.k} className="flex items-center justify-between p-3.5">
                  <div className="min-w-0">
                    <div className="text-sm font-medium">{row.label}</div>
                    <div className="text-xs text-muted-foreground">{row.desc}</div>
                  </div>
                  <Switch
                    checked={row.locked ? true : prefs[row.k as keyof typeof prefs]}
                    disabled={row.locked}
                    onCheckedChange={(v) => !row.locked && setPrefs({ ...prefs, [row.k]: v })}
                  />
                </div>
              ))}
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
            {!customize && (
              <Button variant="ghost" size="sm" onClick={() => setCustomize(true)}>Customize</Button>
            )}
            <Button variant="outline" size="sm" onClick={() => save({ preferences: false, analytics: false, marketing: false })}>
              Reject non-essential
            </Button>
            {customize ? (
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => save(prefs)}>Save choices</Button>
            ) : (
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => save({ preferences: true, analytics: true, marketing: true })}>
                Allow all
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}