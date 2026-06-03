import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from "@/components/ui/sidebar";
import { Brain, FileText, Network, Timer, Briefcase, Newspaper, Calendar, Settings, LayoutDashboard, Sparkles, LogOut, FileSearch } from "lucide-react";

const nav = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/app/ai", label: "Arth AI", icon: Brain },
  { to: "/app/notes", label: "Notes", icon: FileText },
  { to: "/app/documents", label: "Documents", icon: FileSearch },
  { to: "/app/mindmaps", label: "Mind Maps", icon: Network },
  { to: "/app/timer", label: "Timer", icon: Timer },
  { to: "/app/career", label: "Career Hub", icon: Briefcase },
  { to: "/app/news", label: "News", icon: Newspaper },
  { to: "/app/events", label: "Events", icon: Calendar },
  { to: "/app/memory", label: "Memory", icon: Sparkles },
  { to: "/app/settings", label: "Settings", icon: Settings },
];

function AppSidebar() {
  const { profile, signOut } = useAuth();
  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <div className="px-3 py-4">
          <Logo size="sm" to="/app" />
        </div>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {nav.map((n) => (
                <SidebarMenuItem key={n.to}>
                  <SidebarMenuButton asChild>
                    <NavLink to={n.to} end={n.end}
                      className={({ isActive }) => `flex items-center gap-3 ${isActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "hover:bg-sidebar-accent/50"}`}>
                      <n.icon className="h-4 w-4" />
                      <span>{n.label}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <div className="mt-auto p-3 border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-primary to-secondary text-primary-foreground text-xs font-semibold">
              {(profile?.full_name || "A").split(" ").map(n => n[0]).slice(0,2).join("")}
            </div>
            <div className="text-xs overflow-hidden">
              <div className="truncate font-medium">{profile?.full_name || "Arth user"}</div>
              {profile?.arth_id && <div className="text-muted-foreground font-mono truncate">@{profile.arth_id}.arth</div>}
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={signOut} className="w-full justify-start mt-1 text-muted-foreground">
            <LogOut className="h-4 w-4" /> Sign out
          </Button>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}

export default function AppShell() {
  const { user, profile, loading } = useAuth();
  const nav = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!user) nav("/auth");
    else if (profile && !profile.onboarded) nav("/onboarding");
  }, [user, profile, loading, nav]);

  if (loading || !user) return <div className="min-h-dvh grid place-items-center text-muted-foreground">Loading…</div>;

  return (
    <SidebarProvider>
      <div className="min-h-dvh flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 border-b border-border/50 flex items-center gap-2 px-3 sticky top-0 z-30 bg-background/80 backdrop-blur-lg">
            <SidebarTrigger />
          </header>
          <main className="flex-1 min-w-0">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}