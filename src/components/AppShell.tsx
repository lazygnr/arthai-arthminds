import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { useStudySpace } from "@/lib/studySpace";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  Notebook, Network, TimerReset, Briefcase, Newspaper, CalendarDays,
  Settings, Home, Brain, LogOut, FileText, MessageCircle, IdCard, Share2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useIsAdmin } from "@/pages/Admin";

const navGroups = [
  {
    label: "Study",
    items: [
      { to: "/app", label: "Study Home", icon: Home, end: true },
      { to: "/app/ai", label: "Arth AI", icon: MessageCircle },
      { to: "/app/notes", label: "Notes", icon: Notebook },
      { to: "/app/documents", label: "Documents", icon: FileText },
      { to: "/app/mindmaps", label: "Mind Maps", icon: Network },
      { to: "/app/graph", label: "Knowledge Graph", icon: Share2 },
      { to: "/app/timer", label: "Timer", icon: TimerReset },
    ],
  },
  {
    label: "Learn",
    items: [
      { to: "/app/news", label: "News", icon: Newspaper },
      { to: "/app/events", label: "Events", icon: CalendarDays },
    ],
  },
  {
    label: "Career",
    items: [
      { to: "/app/career", label: "Career Hub", icon: Briefcase },
    ],
  },
  {
    label: "Personal",
    items: [
      { to: "/app/me", label: "Arth ID", icon: IdCard },
      { to: "/app/memory", label: "Memory", icon: Brain },
      { to: "/app/settings", label: "Settings", icon: Settings },
    ],
  },
];

const allItems = [...navGroups.flatMap((g) => g.items), { to: "/app/admin", label: "Admin", end: false }];

const mobileNav = [
  { to: "/app", label: "Home", icon: Home, end: true },
  { to: "/app/ai", label: "Arth AI", icon: MessageCircle },
  { to: "/app/notes", label: "Notes", icon: Notebook },
  { to: "/app/timer", label: "Timer", icon: TimerReset },
  { to: "/app/me", label: "Arth ID", icon: IdCard },
];

function AppSidebar() {
  const { profile, signOut } = useAuth();
  const isAdmin = useIsAdmin();
  const groups = isAdmin ? [...navGroups, { label: "Admin", items: [{ to: "/app/admin", label: "Admin", icon: ShieldCheck, end: true }] }] : navGroups;
  return (
    <Sidebar collapsible="icon" className="border-r hairline">
      <SidebarContent className="bg-sidebar">
        <div className="px-3 py-4 border-b hairline">
          <Logo size="sm" to="/app" />
        </div>
        {groups.map((group) => (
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
                          `relative flex items-center gap-2.5 rounded-md transition-colors ${
                            isActive
                              ? "bg-sidebar-accent text-sidebar-accent-foreground before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-[2px] before:rounded-full before:bg-primary"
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
  const { pathname } = useLocation();
  useStudySpace();

  const current =
    allItems.find((i) => (i.end ? pathname === i.to : pathname.startsWith(i.to)))?.label ?? "Workspace";

  useEffect(() => {
    if (loading) return;
    if (!user) { nav("/auth", { replace: true }); return; }
    if (!profile || profile.onboarded === false) {
      nav("/onboarding", { replace: true });
    }
  }, [user, profile, loading, nav]);

  if (loading || !user || !profile) {
    return (
      <div className="min-h-dvh grid place-items-center bg-background">
        <p className="text-sm text-muted-foreground animate-pulse">Preparing your study space…</p>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-dvh flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-12 border-b hairline flex items-center gap-3 px-3 sticky top-0 z-30 bg-background/80 backdrop-blur-xl">
            <SidebarTrigger className="h-8 w-8" aria-label="Toggle navigation" />
            <div className="text-[13px] font-medium truncate">{current}</div>
            <div className="ml-auto inline-flex items-center gap-2">
              <Link
                to="/app/settings"
                aria-label="Settings"
                className="hidden sm:inline-flex h-8 items-center rounded-md px-2 text-[11px] font-mono text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-fast"
              >
                Study space
              </Link>
              <Link
                to="/app/me"
                aria-label="Your Arth ID"
                className="grid h-8 w-8 place-items-center rounded-full bg-muted text-[11px] font-semibold hover:bg-muted/70 transition-fast"
              >
                {(profile?.full_name || "A").split(" ").map((n) => n[0]).slice(0, 2).join("")}
              </Link>
            </div>
          </header>
          <main
            className="flex-1 min-w-0 pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0"
          >
            <Outlet />
          </main>
          <nav
            aria-label="Primary"
            className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t hairline bg-background/90 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
          >
            <ul className="grid grid-cols-5">
              {mobileNav.map((n) => (
                <li key={n.to}>
                  <NavLink
                    to={n.to}
                    end={n.end}
                    className={({ isActive }) =>
                      `flex min-h-[56px] flex-col items-center justify-center gap-1 text-[10px] transition-fast ${
                        isActive ? "text-primary" : "text-muted-foreground"
                      }`
                    }
                  >
                    <n.icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
                    {n.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </SidebarProvider>
  );
}