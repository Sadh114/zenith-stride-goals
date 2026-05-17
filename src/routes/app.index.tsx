import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowUpRight, Target, CheckCircle2, Clock, TrendingUp, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { computeScore, type UomType } from "@/lib/goal-engine";

export const Route = createFileRoute("/app/")({ component: Overview });

type Goal = {
  id: string; title: string; thrust_area: string; status: string; progress: string;
  weightage: number; target: number; achievement: number; uom: UomType;
};

function Overview() {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase.from("goals").select("id,title,thrust_area,status,progress,weightage,target,achievement,uom")
      .eq("owner_id", user.id).then(({ data }) => {
        setGoals((data ?? []) as Goal[]);
        setLoading(false);
      });
  }, [user]);

  const totalWeight = goals.reduce((s, g) => s + g.weightage, 0);
  const avgScore = goals.length
    ? Math.round(goals.reduce((s, g) => s + (computeScore(g.uom, g.target, g.achievement) * g.weightage) / 100, 0))
    : 0;
  const completed = goals.filter(g => g.progress === "completed").length;
  const name = (user?.user_metadata?.full_name as string)?.split(" ")[0] || "there";

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-[12px] uppercase tracking-widest text-muted-foreground">FY26 · Planning phase</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Welcome back, {name}.</h1>
          <p className="mt-1 text-[13.5px] text-muted-foreground">
            Draft your goal sheet before <span className="font-medium text-foreground">June 30</span>. You have {Math.max(0, 100 - totalWeight)}% weightage remaining to allocate.
          </p>
        </div>
        <Link to="/app/goals" className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-[13px] font-medium text-primary-foreground hover:opacity-90">
          <Plus className="h-3.5 w-3.5" /> Open Goal Sheet
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-4 gap-4">
        <Stat icon={Target} label="Active goals" value={String(goals.length)} sub={`of 8 maximum`} />
        <Stat icon={TrendingUp} label="Weightage allocated" value={`${totalWeight}%`} sub={totalWeight === 100 ? "Balanced" : "Needs balancing"} tone={totalWeight === 100 ? "success" : "warning"} />
        <Stat icon={CheckCircle2} label="Completed" value={String(completed)} sub="this cycle" />
        <Stat icon={Clock} label="Avg performance" value={`${avgScore}%`} sub="Weighted across goals" />
      </div>

      <section className="mt-8 rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <div>
            <h2 className="text-[14px] font-semibold">My goal sheet</h2>
            <p className="text-[12px] text-muted-foreground">Quick view — open the builder to edit.</p>
          </div>
          <Link to="/app/goals" className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline">
            Open builder <ArrowUpRight className="h-3 w-3" />
          </Link>
        </div>
        {loading ? (
          <div className="p-10 text-center text-[13px] text-muted-foreground">Loading…</div>
        ) : goals.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="divide-y divide-border">
            {goals.map(g => {
              const score = Math.round(computeScore(g.uom, g.target, g.achievement));
              return (
                <li key={g.id} className="grid grid-cols-[60px_1fr_180px_100px] items-center gap-4 px-5 py-3 hover:bg-surface">
                  <span className="font-mono text-[11px] tabular-nums text-muted-foreground">{g.weightage}%</span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium">{g.title}</p>
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{g.thrust_area}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-border">
                      <div className="absolute inset-y-0 left-0 rounded-full bg-primary" style={{ width: `${Math.min(100, score)}%` }} />
                    </div>
                    <span className="font-mono text-[11px] tabular-nums text-muted-foreground" style={{minWidth: 28}}>{score}%</span>
                  </div>
                  <StatusBadge status={g.status} />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ icon: Icon, label, value, sub, tone = "default" }: { icon: typeof Target; label: string; value: string; sub: string; tone?: "default" | "success" | "warning" }) {
  const toneClass = tone === "success" ? "text-success" : tone === "warning" ? "text-warning" : "text-muted-foreground";
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <span className="text-[11px] uppercase tracking-widest text-muted-foreground">{label}</span>
        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
      <p className={`mt-0.5 text-[11.5px] ${toneClass}`}>{sub}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { c: string; l: string }> = {
    draft: { c: "bg-surface-2 text-muted-foreground border-border", l: "Draft" },
    submitted: { c: "bg-info/10 text-info border-info/20", l: "Submitted" },
    approved: { c: "bg-success/10 text-success border-success/20", l: "Approved" },
    rejected: { c: "bg-destructive/10 text-destructive border-destructive/20", l: "Rejected" },
    rework: { c: "bg-warning/10 text-warning-foreground border-warning/30", l: "Rework" },
    locked: { c: "bg-primary/10 text-primary border-primary/20", l: "Locked" },
    completed: { c: "bg-success/10 text-success border-success/20", l: "Completed" },
  };
  const v = map[status] ?? map.draft;
  return <span className={`inline-flex justify-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${v.c}`}>{v.l}</span>;
}

function EmptyState() {
  return (
    <div className="p-12 text-center">
      <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-accent text-accent-foreground">
        <Target className="h-4 w-4" />
      </div>
      <h3 className="mt-4 text-[14px] font-semibold">No goals yet</h3>
      <p className="mt-1 text-[12.5px] text-muted-foreground">Start by drafting your FY26 goal sheet.</p>
      <Link to="/app/goals" className="mt-5 inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-[12px] font-medium text-primary-foreground hover:opacity-90">
        <Plus className="h-3 w-3" /> Create goal sheet
      </Link>
    </div>
  );
}
