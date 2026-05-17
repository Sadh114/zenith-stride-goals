import { Outlet, Link, useNavigate, useRouterState, createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import {
  LayoutDashboard,
  Target,
  CheckCircle2,
  BarChart3,
  Bell,
  Settings as SettingsIcon,
  LogOut,
  ShieldCheck,
  Users,
  ChevronDown,
} from "lucide-react";

import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

type NavItem = { to: string; label: string; icon: typeof Target; exact?: boolean };
const NAV: NavItem[] = [
  { to: "/app", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/app/goals", label: "My Goals", icon: Target },
  { to: "/app/checkins", label: "Check-ins", icon: CheckCircle2 },
  { to: "/app/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/app/notifications", label: "Notifications", icon: Bell },
];

function AppLayout() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
  }, [user, loading, navigate]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-5 w-5 animate-spin rounded-full border-2 border-border border-t-primary" />
      </div>
    );
  }

  const name = (user.user_metadata?.full_name as string) || user.email?.split("@")[0] || "Member";
  const initials = name.split(" ").map(s => s[0]).slice(0,2).join("").toUpperCase();

  return (
    <div className="min-h-screen bg-surface">
      <div className="grid grid-cols-[240px_1fr]">
        {/* SIDEBAR */}
        <aside className="sticky top-0 flex h-screen flex-col border-r border-border bg-card">
          <div className="flex h-14 items-center gap-2 border-b border-border px-4">
            <div className="grid h-7 w-7 place-items-center rounded-md bg-primary text-primary-foreground">
              <Target className="h-3.5 w-3.5" strokeWidth={2.5} />
            </div>
            <span className="text-[14px] font-semibold tracking-tight">AtomGoal</span>
            <span className="ml-auto rounded-md border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">FY26</span>
          </div>

          <nav className="flex-1 space-y-0.5 p-2">
            <p className="px-2 pb-1 pt-3 text-[10px] font-medium uppercase tracking-widest text-muted-foreground">Workspace</p>
            {NAV.map((item) => {
              const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to as "/app"}
                  className={`flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition ${
                    active ? "bg-accent text-accent-foreground font-medium" : "text-muted-foreground hover:bg-surface hover:text-foreground"
                  }`}
                >
                  <item.icon className="h-3.5 w-3.5" strokeWidth={2} />
                  {item.label}
                </Link>
              );
            })}

            <p className="px-2 pb-1 pt-5 text-[10px] font-medium uppercase tracking-widest text-muted-foreground">Account</p>
            <Link to="/app/settings" className={`flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition ${pathname.startsWith("/app/settings")?"bg-accent text-accent-foreground font-medium":"text-muted-foreground hover:bg-surface hover:text-foreground"}`}>
              <SettingsIcon className="h-3.5 w-3.5" /> Settings
            </Link>
          </nav>

          <div className="border-t border-border p-3">
            <div className="flex items-center gap-2.5 rounded-md p-1.5 hover:bg-surface">
              <div className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-[12px] font-semibold text-primary">{initials}</div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-medium">{name}</p>
                <p className="truncate text-[11px] text-muted-foreground">{user.email}</p>
              </div>
              <button onClick={() => signOut()} title="Sign out" className="rounded-md p-1.5 text-muted-foreground hover:bg-surface-2 hover:text-foreground">
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </aside>

        {/* MAIN */}
        <div className="flex min-h-screen flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-card/80 px-6 backdrop-blur-md">
            <div className="flex items-center gap-2 text-[13px]">
              <Crumbs pathname={pathname} />
            </div>
            <div className="flex items-center gap-2 text-[12px]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 font-medium text-success">
                <ShieldCheck className="h-3 w-3" /> Planning phase · ends Jun 30
              </span>
              <Link to="/app/notifications" className="rounded-md p-2 text-muted-foreground hover:bg-surface hover:text-foreground">
                <Bell className="h-4 w-4" />
              </Link>
              <button className="flex items-center gap-1 rounded-md border border-border bg-card px-2 py-1 text-[12px] font-medium hover:bg-surface">
                <Users className="h-3.5 w-3.5" /> Employee
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>
            </div>
          </header>
          <div className="flex-1">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}

function Crumbs({ pathname }: { pathname: string }) {
  const map: Record<string, string> = {
    "/app": "Overview",
    "/app/goals": "My Goals",
    "/app/checkins": "Check-ins",
    "/app/analytics": "Analytics",
    "/app/notifications": "Notifications",
    "/app/settings": "Settings",
  };
  const label = map[pathname] ?? "Workspace";
  return (
    <>
      <span className="text-muted-foreground">AtomGoal</span>
      <span className="text-muted-foreground/60">/</span>
      <span className="font-medium">{label}</span>
    </>
  );
}
