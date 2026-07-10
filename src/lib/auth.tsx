import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Session, User } from "@supabase/supabase-js";

type Profile = {
  id: string;
  arth_id: string | null;
  full_name: string | null;
  email: string | null;
  degree: string | null;
  college: string | null;
  semester: string | null;
  career_goal: string | null;
  interests: string[] | null;
  study_style: string | null;
  memory_enabled: boolean;
  onboarded: boolean;
  ai_personality: string | null;
  ai_custom_instructions: string | null;
};

type Ctx = {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthCtx = createContext<Ctx>({} as Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = async (uid: string) => {
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", uid).maybeSingle();
      if (data) {
        setProfile(data as Profile);
        return;
      }
      if (error && error.code !== "PGRST116") {
        setProfile(null);
        return;
      }
      await new Promise((resolve) => window.setTimeout(resolve, 250));
    }
    setProfile(null);
  };

  useEffect(() => {
    let active = true;
    let restored = false;

    const restoreSession = async () => {
      setLoading(true);
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      setSession(data.session);
      if (data.session?.user) {
        await loadProfile(data.session.user.id);
      } else {
        setProfile(null);
      }
      restored = true;
      if (active) setLoading(false);
    };

    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (!restored && event === "INITIAL_SESSION") return;
      setLoading(true);
      setSession(s);
      if (s?.user) {
        window.setTimeout(() => {
          void loadProfile(s.user.id).finally(() => {
            if (active) setLoading(false);
          });
        }, 0);
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    void restoreSession();

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthCtx.Provider
      value={{
        user: session?.user ?? null,
        session,
        profile,
        loading,
        refreshProfile: async () => { if (session?.user) await loadProfile(session.user.id); },
        signOut: async () => { await supabase.auth.signOut(); },
      }}
    >
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);