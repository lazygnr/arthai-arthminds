import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { SiteFooter } from "@/components/SiteFooter";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  Sparkles, Notebook, Network, TimerReset, Briefcase, Newspaper, CalendarDays,
  Settings, LayoutGrid, Brain, LogOut, FileText, MessageCircle, IdCard, Clock,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";

const navGroups = [
  {
    label: "Workspace",
    items: [
      { to: "/app", label: "Dashboard", icon: LayoutGrid, end: true },
      { to: "/app/ai", label: "Arth AI", icon: MessageCircle },
      { to: "/app/notes", label: "Notes", icon: Notebook },
      { to: "/app/documents", label: "Documents", icon: FileText },
      { to: "/app/mindmaps", label: "Mind Maps", icon: Network },
    ],
  },
  {
    label: "Grow",
    items: [
      { to: "/app/timer", label: "Focus", icon: TimerReset },
      { to: "/app/career", label: "Career Hub", icon: Briefcase },
      { to: "/app/news", label: "News", icon: Newspaper },
      { to: "/app/events", label: "Events", icon: CalendarDays },
    ],
  },
  {
    label: "Personal",
    items: [
      { to: "/app/me", label: "My Arth ID", icon: IdCard },
      { to: "/app/memory", label: "Memory", icon: Brain },
      { to: "/app/settings", label: "Settings", icon: Settings },
    ],
  },
];

function AppSidebar() {
  const { profile, signOut } = useAuth();
  return (
    <Sidebar collapsible="icon" className="border-r hairline">
      <SidebarContent className="bg-sidebar">
        <div className="px-3 py-4 border-b hairline">
          <Logo size="sm" to="/app" />
        </div>
        {navGroups.map((group) => (
          <SidebarGroup key={group.label} className="px-2 pt-3">
            <div className="px-2 mb-1.5 text-[10px] font-mono uppercase tracking-[0.18em] text-muted-foreground/70">
              {group.label}
            </div>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((n) => (
                  <SidebarMenuItem key={n.to}>
                    <SidebarMenuButton asChild className="h-8 text-[13px]">
                      <NavLink
                        to={n.to} end={n.end}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 rounded-md transition-colors ${
                            isActive
                              ? "bg-sidebar-accent text-sidebar-accent-foreground"
                              : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
                          }`
                        }>
                        <n.icon className="h-4 w-4" strokeWidth={1.75} />
                        <span>{n.label}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
        <div className="mt-auto p-3 border-t hairline">
          <div className="flex items-center gap-3 px-2 py-2 rounded-md hover:bg-sidebar-accent/40 transition-colors">
            <div className="grid h-8 w-8 place-items-center rounded-md bg-muted text-foreground text-xs font-semibold">
              {(profile?.full_name || "A").split(" ").map(n => n[0]).slice(0,2).join("")}
            </div>
            <div className="text-xs overflow-hidden">
              <div className="truncate font-medium">{profile?.full_name || "Arth user"}</div>
              {profile?.arth_id && <div className="text-muted-foreground font-mono truncate">@{profile.arth_id}.arth</div>}
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={signOut} className="w-full justify-start mt-1 text-muted-foreground h-8 text-[13px]">
            <LogOut className="h-4 w-4" strokeWidth={1.75} /> Sign out
          </Button>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}

export default function AppShell() {
  const { user, profile, loading } = useAuth();
  const nav = useNavigate();
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!user) { nav("/auth", { replace: true }); return; }
    // If no profile row exists yet (trigger delay / new signup), send to onboarding
    if (!profile || profile.onboarded === false) {
      nav("/onboarding", { replace: true });
    }
  }, [user, profile, loading, nav]);

  if (loading || !user) return <div className="min-h-dvh grid place-items-center text-muted-foreground">Loading…</div>;

  return (
    <SidebarProvider>
      <div className="min-h-dvh flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-12 border-b hairline flex items-center gap-3 px-3 sticky top-0 z-30 bg-background/80 backdrop-blur-xl">
            <SidebarTrigger className="h-7 w-7" />
            <div className="text-xs font-mono text-muted-foreground/60 tracking-wider uppercase">Arth · Workspace</div>
            <div className="ml-auto inline-flex items-center gap-3">
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border hairline px-2 py-1 text-[10px] font-mono text-muted-foreground">
                <Clock className="h-3 w-3 text-primary" />
                {now.toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" })}
              </span>
              <Link to="/app/me" className="hidden md:inline-flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground/80 hover:text-foreground">
                {profile?.arth_id ? `@${profile.arth_id}.arth` : "Arth ID"}
              </Link>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-muted-foreground/60">
                <Sparkles className="h-3 w-3 text-primary" /> Think Arth.
              </span>
            </div>
          </header>
          <main className="flex-1 min-w-0">
            <Outlet />
          </main>
          <SiteFooter />
        </div>
      </div>
    </SidebarProvider>
  );
}