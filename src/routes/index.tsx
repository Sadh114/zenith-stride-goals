import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Target,
  CheckCircle2,
  TrendingUp,
  Shield,
  Users,
  BarChart3,
  ArrowRight,
  ChevronRight,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AtomGoal — Enterprise Goal Setting & Performance Platform" },
      { name: "description", content: "Set goals, run quarterly check-ins, and track performance with audit-grade clarity. Built for modern enterprises." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <Hero />
      <LogoStrip />
      <Features />
      <Workflow />
      <Stats />
      <CTA />
      <Footer />
    </div>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-2">
          <Logo />
          <span className="text-[15px] font-semibold tracking-tight">AtomGoal</span>
        </Link>
        <nav className="hidden items-center gap-7 text-[13px] text-muted-foreground md:flex">
          <a href="#features" className="hover:text-foreground transition">Platform</a>
          <a href="#workflow" className="hover:text-foreground transition">Workflow</a>
          <a href="#stats" className="hover:text-foreground transition">Customers</a>
          <a href="#" className="hover:text-foreground transition">Pricing</a>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/login" className="text-[13px] font-medium text-muted-foreground hover:text-foreground px-3 py-1.5">
            Sign in
          </Link>
          <Link
            to="/login"
            search={{ mode: "signup" }}
            className="inline-flex items-center gap-1 rounded-md bg-foreground px-3 py-1.5 text-[13px] font-medium text-background transition hover:opacity-90"
          >
            Book a demo <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}

function Logo() {
  return (
    <div className="grid h-7 w-7 place-items-center rounded-md bg-primary text-primary-foreground">
      <Target className="h-4 w-4" strokeWidth={2.5} />
    </div>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border/60">
      <div className="bg-grid bg-grid-faded absolute inset-0 opacity-70" />
      <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-20 lg:pt-28">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-[12px] font-medium text-muted-foreground">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-success" />
            FY26 cycle is now open — Planning phase active
          </div>
          <h1 className="mt-6 text-5xl font-semibold leading-[1.05] tracking-tight text-foreground md:text-6xl">
            Enterprise goal management,<br />
            <span className="text-muted-foreground">without the spreadsheet sprawl.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
            AtomGoal gives People teams a single source of truth for goal setting, approvals,
            quarterly check-ins and performance analytics — with the audit trail your CFO expects.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Link
              to="/login"
              search={{ mode: "signup" }}
              className="inline-flex h-10 items-center gap-1.5 rounded-md bg-primary px-4 text-[13px] font-medium text-primary-foreground shadow-sm transition hover:opacity-90"
            >
              Start free trial <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/login"
              className="inline-flex h-10 items-center rounded-md border border-border bg-card px-4 text-[13px] font-medium text-foreground transition hover:bg-surface-2"
            >
              See live demo
            </Link>
          </div>
          <p className="mt-3 text-[12px] text-muted-foreground">SOC 2 Type II · GDPR · No credit card required</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
          className="relative mx-auto mt-16 max-w-5xl"
        >
          <DashboardPreview />
        </motion.div>
      </div>
    </section>
  );
}

function DashboardPreview() {
  return (
    <div className="overflow-hidden rounded-xl border border-border-strong bg-card shadow-lg">
      <div className="flex items-center gap-1.5 border-b border-border bg-surface-2 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
        <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
        <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
        <span className="ml-3 font-mono text-[11px] text-muted-foreground">app.atomgoal.com / goals / fy26</span>
      </div>
      <div className="grid grid-cols-[200px_1fr]">
        <aside className="border-r border-border p-3 text-[12px]">
          {["Overview","My Goals","Check-ins","Team","Analytics","Audit log"].map((l, i) => (
            <div key={l} className={`flex items-center gap-2 rounded-md px-2.5 py-1.5 ${i===1?"bg-accent text-accent-foreground":"text-muted-foreground"}`}>
              <span className="h-1 w-1 rounded-full bg-current" /> {l}
            </div>
          ))}
        </aside>
        <div className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">FY26 · Planning</p>
              <h3 className="mt-0.5 text-[15px] font-semibold">My Goal Sheet</h3>
            </div>
            <div className="flex items-center gap-2 text-[12px]">
              <span className="rounded-full bg-success/10 px-2 py-0.5 font-medium text-success">100% allocated</span>
              <span className="rounded-md border border-border bg-card px-2 py-1 font-medium">Submit</span>
            </div>
          </div>
          <div className="space-y-2">
            {[
              { area: "Business Growth", title: "ARR expansion in enterprise segment", w: 30, p: 72, c: "var(--color-chart-1)" },
              { area: "Customer Excellence", title: "NPS lift to 62 across SMB", w: 20, p: 58, c: "var(--color-chart-2)" },
              { area: "Operational Efficiency", title: "Reduce mean ticket resolution to 4h", w: 25, p: 84, c: "var(--color-chart-4)" },
              { area: "People Development", title: "Mentor 4 ICs to senior tier", w: 15, p: 40, c: "var(--color-chart-3)" },
              { area: "Innovation", title: "Ship 2 GA agent workflows", w: 10, p: 50, c: "var(--color-chart-5)" },
            ].map((g) => (
              <div key={g.title} className="flex items-center gap-4 rounded-lg border border-border bg-surface px-3 py-2.5">
                <span className="font-mono text-[10px] text-muted-foreground" style={{ minWidth: 24 }}>{g.w}%</span>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-[12px] font-medium">{g.title}</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{g.area}</p>
                </div>
                <div className="flex w-40 items-center gap-2">
                  <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-border">
                    <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${g.p}%`, background: g.c }} />
                  </div>
                  <span className="font-mono text-[11px] tabular-nums text-muted-foreground" style={{minWidth:28}}>{g.p}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function LogoStrip() {
  const logos = ["NORTHWIND", "CONTOSO", "FABRIKAM", "TAILSPIN", "ADATUM", "PROSEWARE"];
  return (
    <section className="border-b border-border/60 bg-surface">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <p className="text-center text-[11px] font-medium uppercase tracking-widest text-muted-foreground">
          Trusted by people teams at high-growth enterprises
        </p>
        <div className="mt-6 grid grid-cols-3 items-center gap-8 md:grid-cols-6">
          {logos.map((l) => (
            <span key={l} className="text-center text-sm font-semibold tracking-[0.18em] text-muted-foreground/70">{l}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Features() {
  const features = [
    { icon: Target, title: "Structured goal sheets", body: "Enforce thrust areas, UoM types, weightage limits and target-setting policy in real-time as employees draft." },
    { icon: CheckCircle2, title: "Approval workflows", body: "Managers review, edit targets inline, request rework, and lock approved goals with a full audit trail." },
    { icon: TrendingUp, title: "Quarterly check-ins", body: "Time-windowed phases for Q1–Q4 plus mid-year. Achievement scoring uses BRD-aligned formulas automatically." },
    { icon: Users, title: "Shared & cascaded goals", body: "Push departmental KPIs to teams. Owner adjusts weightage, achievement syncs from the primary owner." },
    { icon: BarChart3, title: "Executive analytics", body: "QoQ trends, department heatmaps, check-in compliance and manager effectiveness in one boardroom-ready view." },
    { icon: Shield, title: "Compliance grade audit", body: "Every change captured: actor, before/after, timestamp, device. Searchable, exportable, immutable." },
  ];
  return (
    <section id="features" className="border-b border-border/60">
      <div className="mx-auto max-w-7xl px-6 py-24">
        <div className="max-w-2xl">
          <p className="text-[12px] font-medium uppercase tracking-widest text-primary">Platform</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
            Everything your performance cycle needs.
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            Designed for the rigour of Workday, the speed of Linear, and the clarity of a tool people actually want to open.
          </p>
        </div>
        <div className="mt-14 grid gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="group bg-card p-7 transition hover:bg-surface">
              <f.icon className="h-5 w-5 text-primary" strokeWidth={2} />
              <h3 className="mt-5 text-[15px] font-semibold tracking-tight">{f.title}</h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Workflow() {
  const steps = [
    { phase: "Planning", month: "May", title: "Draft & submit goal sheets", body: "Employees create up to 8 weighted goals across thrust areas. Validation enforces 100% total." },
    { phase: "Q1", month: "Jul", title: "First check-in", body: "Self-assessed achievement, manager comments, automatic score computation per UoM type." },
    { phase: "Q2", month: "Oct", title: "Mid-year calibration", body: "Compare planned vs actual. Manager realigns weightage, HR opens unlock requests if needed." },
    { phase: "Q3 · Q4", month: "Jan · Mar", title: "Close-out", body: "Final scoring, exports for compensation review, year-on-year analytics roll up to leadership." },
  ];
  return (
    <section id="workflow" className="border-b border-border/60 bg-surface">
      <div className="mx-auto max-w-7xl px-6 py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="text-[12px] font-medium uppercase tracking-widest text-primary">Workflow</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">A cycle that runs itself.</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
              AtomGoal automatically detects the active phase, locks closed windows, and escalates overdue work
              through the org chart.
            </p>
          </div>
          <ol className="relative space-y-6 border-l border-border pl-8">
            {steps.map((s) => (
              <li key={s.phase} className="relative">
                <span className="absolute -left-[34px] grid h-5 w-5 place-items-center rounded-full border border-border bg-card">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                </span>
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">{s.phase}</span>
                  <span className="font-mono text-[11px] text-muted-foreground">· {s.month}</span>
                </div>
                <h3 className="mt-1 text-[15px] font-semibold tracking-tight">{s.title}</h3>
                <p className="mt-1 text-[13.5px] leading-relaxed text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Stats() {
  const stats = [
    { v: "12,400+", l: "Goals tracked monthly" },
    { v: "98.2%", l: "Check-in compliance" },
    { v: "4.3h", l: "Avg approval turnaround" },
    { v: "SOC 2", l: "Type II certified" },
  ];
  return (
    <section id="stats" className="border-b border-border/60">
      <div className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.l} className="bg-card p-8 text-center">
              <p className="text-3xl font-semibold tracking-tight text-foreground">{s.v}</p>
              <p className="mt-1 text-[12px] uppercase tracking-widest text-muted-foreground">{s.l}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section className="border-b border-border/60">
      <div className="mx-auto max-w-7xl px-6 py-24 text-center">
        <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Ready to run your next performance cycle?</h2>
        <p className="mx-auto mt-3 max-w-xl text-[15px] text-muted-foreground">
          Try AtomGoal with seeded enterprise data — no credit card, no install.
        </p>
        <div className="mt-7 flex items-center justify-center gap-3">
          <Link to="/login" search={{ mode: "signup" }} className="inline-flex h-10 items-center gap-1.5 rounded-md bg-primary px-4 text-[13px] font-medium text-primary-foreground hover:opacity-90">
            Create your account <ChevronRight className="h-3.5 w-3.5" />
          </Link>
          <Link to="/login" className="inline-flex h-10 items-center rounded-md border border-border bg-card px-4 text-[13px] font-medium hover:bg-surface-2">
            Sign in
          </Link>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-surface">
      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-center gap-2">
            <Logo />
            <span className="text-[13px] font-semibold tracking-tight">AtomGoal</span>
            <span className="ml-3 text-[12px] text-muted-foreground">© 2026 AtomGoal Inc.</span>
          </div>
          <div className="flex gap-6 text-[12px] text-muted-foreground">
            <a href="#" className="hover:text-foreground">Security</a>
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Status</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
