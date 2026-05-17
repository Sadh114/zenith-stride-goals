import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Send, AlertCircle, Loader2, CheckCircle2, Info } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { MAX_GOALS, MIN_WEIGHTAGE, TOTAL_WEIGHTAGE, THRUST_AREAS, UOM_OPTIONS, type UomType } from "@/lib/goal-engine";

export const Route = createFileRoute("/app/goals")({ component: GoalSheetBuilder });

type Draft = {
  id?: string;
  thrust_area: string;
  title: string;
  description: string;
  uom: UomType;
  uom_label: string;
  target: number;
  weightage: number;
  status?: string;
  is_locked?: boolean;
};

const empty = (): Draft => ({
  thrust_area: THRUST_AREAS[0],
  title: "",
  description: "",
  uom: "max",
  uom_label: "",
  target: 0,
  weightage: 0,
});

function GoalSheetBuilder() {
  const { user } = useAuth();
  const [cycleId, setCycleId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: cycle } = await supabase.from("goal_cycles").select("id").eq("is_active", true).maybeSingle();
      setCycleId(cycle?.id ?? null);
      const { data: goals } = await supabase.from("goals").select("*").eq("owner_id", user.id);
      if (goals && goals.length) {
        setDrafts(goals.map((g) => ({
          id: g.id, thrust_area: g.thrust_area, title: g.title, description: g.description ?? "",
          uom: g.uom as UomType, uom_label: g.uom_label ?? "",
          target: Number(g.target), weightage: g.weightage, status: g.status, is_locked: g.is_locked,
        })));
      } else {
        setDrafts([empty()]);
      }
      setLoading(false);
    })();
  }, [user]);

  const totalWeight = useMemo(() => drafts.reduce((s, d) => s + (d.weightage || 0), 0), [drafts]);
  const issues = useMemo(() => {
    const errs: string[] = [];
    if (drafts.length === 0) errs.push("Add at least one goal.");
    if (drafts.length > MAX_GOALS) errs.push(`Maximum ${MAX_GOALS} goals allowed.`);
    if (totalWeight !== TOTAL_WEIGHTAGE) errs.push(`Total weightage must equal exactly ${TOTAL_WEIGHTAGE}% (currently ${totalWeight}%).`);
    drafts.forEach((d, i) => {
      if (!d.title.trim()) errs.push(`Goal ${i + 1}: title is required.`);
      if (d.weightage < MIN_WEIGHTAGE) errs.push(`Goal ${i + 1}: minimum weightage is ${MIN_WEIGHTAGE}%.`);
      if (d.target <= 0 && d.uom !== "zero") errs.push(`Goal ${i + 1}: target must be greater than zero.`);
    });
    return errs;
  }, [drafts, totalWeight]);

  const update = (i: number, patch: Partial<Draft>) => {
    setDrafts((cur) => cur.map((d, idx) => (idx === i ? { ...d, ...patch } : d)));
  };

  const add = () => {
    if (drafts.length >= MAX_GOALS) { toast.error(`Maximum ${MAX_GOALS} goals allowed`); return; }
    setDrafts((cur) => [...cur, empty()]);
  };

  const remove = async (i: number) => {
    const d = drafts[i];
    if (d.is_locked) { toast.error("This goal is locked and cannot be removed."); return; }
    if (d.id) {
      const { error } = await supabase.from("goals").delete().eq("id", d.id);
      if (error) { toast.error(error.message); return; }
    }
    setDrafts((cur) => cur.filter((_, idx) => idx !== i));
    toast.success("Goal removed");
  };

  const save = async (submit = false) => {
    if (!user || !cycleId) { toast.error("No active cycle"); return; }
    if (submit && issues.length > 0) { toast.error("Please resolve validation errors first"); return; }
    setSaving(true);
    const rows = drafts.map((d) => ({
      id: d.id,
      owner_id: user.id,
      cycle_id: cycleId,
      thrust_area: d.thrust_area,
      title: d.title.trim(),
      description: d.description || null,
      uom: d.uom,
      uom_label: d.uom_label || null,
      target: d.target,
      weightage: d.weightage,
      status: submit ? "submitted" : (d.status ?? "draft"),
      submitted_at: submit ? new Date().toISOString() : null,
    }));
    const { error } = await supabase.from("goals").upsert(rows as never).select();
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(submit ? "Goal sheet submitted for approval" : "Draft saved");
    // refresh ids
    const { data } = await supabase.from("goals").select("*").eq("owner_id", user.id);
    setDrafts((data ?? []).map((g) => ({
      id: g.id, thrust_area: g.thrust_area, title: g.title, description: g.description ?? "",
      uom: g.uom as UomType, uom_label: g.uom_label ?? "",
      target: Number(g.target), weightage: g.weightage, status: g.status, is_locked: g.is_locked,
    })));
  };

  if (loading) {
    return <div className="grid h-[60vh] place-items-center"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;
  }

  const pct = Math.min(100, totalWeight);
  const tone = totalWeight === 100 ? "success" : totalWeight > 100 ? "destructive" : "warning";

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <header className="flex items-end justify-between gap-6">
        <div>
          <p className="text-[12px] uppercase tracking-widest text-muted-foreground">FY26 · Goal Sheet</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Build your goals for the cycle</h1>
          <p className="mt-1 text-[13.5px] text-muted-foreground">
            Up to {MAX_GOALS} goals across thrust areas. Each goal needs at least {MIN_WEIGHTAGE}% weightage. Total must equal {TOTAL_WEIGHTAGE}%.
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">Weightage allocated</p>
          <p className={`mt-1 text-3xl font-semibold tabular-nums ${tone === "success" ? "text-success" : tone === "destructive" ? "text-destructive" : "text-warning"}`}>{totalWeight}<span className="text-base text-muted-foreground">/100%</span></p>
          <div className="mt-2 h-1.5 w-44 overflow-hidden rounded-full bg-border">
            <div className={`h-full rounded-full transition-all ${tone === "success" ? "bg-success" : tone === "destructive" ? "bg-destructive" : "bg-warning"}`} style={{ width: `${pct}%` }} />
          </div>
        </div>
      </header>

      {issues.length > 0 && (
        <div className="mt-6 rounded-lg border border-warning/30 bg-warning/5 p-4">
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 text-warning" />
            <div className="flex-1">
              <p className="text-[13px] font-medium text-foreground">{issues.length} issue{issues.length > 1 ? "s" : ""} to resolve before submitting</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[12.5px] text-muted-foreground">
                {issues.slice(0, 4).map((e) => <li key={e}>{e}</li>)}
                {issues.length > 4 && <li>+{issues.length - 4} more…</li>}
              </ul>
            </div>
          </div>
        </div>
      )}

      <section className="mt-6 space-y-3">
        {drafts.map((d, i) => (
          <GoalRow key={d.id ?? `new-${i}`} index={i} draft={d} onChange={(p) => update(i, p)} onRemove={() => remove(i)} />
        ))}
      </section>

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={add}
          disabled={drafts.length >= MAX_GOALS}
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-dashed border-border-strong bg-card px-3 text-[13px] font-medium text-muted-foreground hover:text-foreground disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" /> Add goal {drafts.length}/{MAX_GOALS}
        </button>
        <div className="flex items-center gap-2">
          <button onClick={() => save(false)} disabled={saving} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-card px-4 text-[13px] font-medium hover:bg-surface disabled:opacity-60">
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} Save draft
          </button>
          <button onClick={() => save(true)} disabled={saving || issues.length > 0} className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-[13px] font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50">
            <Send className="h-3.5 w-3.5" /> Submit for approval
          </button>
        </div>
      </div>

      <div className="mt-8 flex items-start gap-2 rounded-lg border border-border bg-surface p-3 text-[12.5px] text-muted-foreground">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <p>Once approved, goals are <span className="font-medium text-foreground">locked</span> — only achievement updates are allowed during quarterly check-ins. Your manager can request rework before approval.</p>
      </div>
    </div>
  );
}

function GoalRow({ index, draft, onChange, onRemove }: {
  index: number; draft: Draft; onChange: (p: Partial<Draft>) => void; onRemove: () => void;
}) {
  const locked = draft.is_locked;
  return (
    <div className={`rounded-xl border bg-card p-4 transition ${locked ? "border-primary/30 bg-primary/[0.02]" : "border-border"}`}>
      <div className="flex items-start gap-3">
        <div className="grid h-7 w-7 place-items-center rounded-md bg-surface-2 font-mono text-[12px] font-medium text-muted-foreground">
          {index + 1}
        </div>
        <div className="grid flex-1 grid-cols-12 gap-3">
          <div className="col-span-12 md:col-span-4">
            <Label>Thrust area</Label>
            <Select value={draft.thrust_area} onChange={(v) => onChange({ thrust_area: v })} disabled={locked}>
              {THRUST_AREAS.map((a) => <option key={a}>{a}</option>)}
            </Select>
          </div>
          <div className="col-span-12 md:col-span-8">
            <Label>Goal title <span className="text-destructive">*</span></Label>
            <Input value={draft.title} onChange={(v) => onChange({ title: v })} placeholder="e.g. Grow enterprise ARR by 35% YoY" disabled={locked} />
          </div>
          <div className="col-span-12">
            <Label>Description <span className="text-muted-foreground">(optional)</span></Label>
            <textarea
              value={draft.description}
              onChange={(e) => onChange({ description: e.target.value })}
              disabled={locked}
              rows={2}
              placeholder="Context, success criteria, dependencies…"
              className="block w-full rounded-md border border-input bg-card px-3 py-2 text-[13px] outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20 disabled:bg-surface disabled:text-muted-foreground"
            />
          </div>
          <div className="col-span-6 md:col-span-3">
            <Label>UoM type</Label>
            <Select value={draft.uom} onChange={(v) => onChange({ uom: v as UomType })} disabled={locked}>
              {UOM_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </Select>
          </div>
          <div className="col-span-6 md:col-span-3">
            <Label>Unit label</Label>
            <Input value={draft.uom_label} onChange={(v) => onChange({ uom_label: v })} placeholder="e.g. USD, %, days" disabled={locked} />
          </div>
          <div className="col-span-6 md:col-span-3">
            <Label>Target</Label>
            <Input type="number" value={String(draft.target)} onChange={(v) => onChange({ target: Number(v) })} disabled={locked} />
          </div>
          <div className="col-span-6 md:col-span-3">
            <Label>Weightage (%)</Label>
            <Input type="number" min={0} max={100} value={String(draft.weightage)} onChange={(v) => onChange({ weightage: Math.max(0, Math.min(100, Number(v))) })} disabled={locked} />
            {draft.weightage > 0 && draft.weightage < MIN_WEIGHTAGE && (
              <p className="mt-1 text-[11px] text-destructive">Min {MIN_WEIGHTAGE}%</p>
            )}
          </div>
        </div>
        <button onClick={onRemove} disabled={locked} className="rounded-md p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-30">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
      {locked && (
        <div className="mt-3 flex items-center gap-1.5 text-[11.5px] font-medium text-primary">
          <CheckCircle2 className="h-3 w-3" /> Locked · approved by manager · update achievement via check-ins
        </div>
      )}
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <span className="mb-1 block text-[11.5px] font-medium text-foreground">{children}</span>;
}
function Input({ value, onChange, type = "text", ...rest }: { value: string; onChange: (v: string) => void; type?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type">) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      {...rest}
      className="block h-9 w-full rounded-md border border-input bg-card px-3 text-[13px] outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20 disabled:bg-surface disabled:text-muted-foreground"
    />
  );
}
function Select({ value, onChange, disabled, children }: { value: string; onChange: (v: string) => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className="block h-9 w-full rounded-md border border-input bg-card px-2.5 text-[13px] outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20 disabled:bg-surface disabled:text-muted-foreground"
    >{children}</select>
  );
}
