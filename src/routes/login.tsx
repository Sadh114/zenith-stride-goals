import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Target, Loader2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";

const searchSchema = z.object({
  mode: z.enum(["signin", "signup"]).optional(),
});

export const Route = createFileRoute("/login")({
  validateSearch: (s) => searchSchema.parse(s),
  head: () => ({
    meta: [{ title: "Sign in — AtomGoal" }, { name: "description", content: "Sign in to AtomGoal." }],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { mode } = Route.useSearch();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [tab, setTab] = useState<"signin" | "signup">(mode ?? "signin");

  useEffect(() => {
    if (!loading && user) navigate({ to: "/app" });
  }, [user, loading, navigate]);

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden border-r border-border bg-surface lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="bg-grid bg-grid-faded absolute inset-0 opacity-50" />
        <div className="relative flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-md bg-primary text-primary-foreground">
            <Target className="h-4 w-4" strokeWidth={2.5} />
          </div>
          <span className="text-[15px] font-semibold tracking-tight">AtomGoal</span>
        </div>
        <div className="relative max-w-md">
          <blockquote className="text-2xl font-medium leading-snug tracking-tight">
            “We retired four spreadsheets and one Confluence space the week we rolled out AtomGoal.”
          </blockquote>
          <div className="mt-6 flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-primary/10 text-[13px] font-semibold text-primary">PR</div>
            <div>
              <p className="text-[13px] font-medium">Priya Raghavan</p>
              <p className="text-[12px] text-muted-foreground">VP People Ops · Northwind</p>
            </div>
          </div>
        </div>
        <p className="relative text-[11px] uppercase tracking-widest text-muted-foreground">SOC 2 · GDPR · ISO 27001</p>
      </div>

      <div className="flex items-center justify-center p-6 lg:p-12">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-sm"
        >
          <h1 className="text-2xl font-semibold tracking-tight">
            {tab === "signin" ? "Sign in to AtomGoal" : "Create your AtomGoal account"}
          </h1>
          <p className="mt-1.5 text-[13px] text-muted-foreground">
            {tab === "signin" ? "Enter your work email to continue." : "It only takes a minute."}
          </p>

          <div className="mt-6 inline-flex rounded-md border border-border bg-surface p-0.5 text-[12px]">
            <button
              onClick={() => setTab("signin")}
              className={`px-3 py-1.5 rounded-[5px] font-medium transition ${tab==="signin"?"bg-card text-foreground shadow-xs":"text-muted-foreground"}`}
            >Sign in</button>
            <button
              onClick={() => setTab("signup")}
              className={`px-3 py-1.5 rounded-[5px] font-medium transition ${tab==="signup"?"bg-card text-foreground shadow-xs":"text-muted-foreground"}`}
            >Sign up</button>
          </div>

          {tab === "signin" ? <SignInForm /> : <SignUpForm onSwitch={() => setTab("signin")} />}
        </motion.div>
      </div>
    </div>
  );
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="text-[12px] font-medium text-foreground">{label}</span>
      <input
        {...props}
        className="mt-1.5 block h-9 w-full rounded-md border border-input bg-card px-3 text-[13px] outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
      />
    </label>
  );
}

function SignInForm() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await signIn(email, password);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Welcome back");
    navigate({ to: "/app" });
  };

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <Field label="Work email" type="email" required value={email} onChange={(e)=>setEmail(e.target.value)} autoComplete="email" />
      <Field label="Password" type="password" required value={password} onChange={(e)=>setPassword(e.target.value)} autoComplete="current-password" />
      <button disabled={busy} className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-primary text-[13px] font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60">
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <>Sign in <ArrowRight className="h-3.5 w-3.5" /></>}
      </button>
    </form>
  );
}

function SignUpForm({ onSwitch }: { onSwitch: () => void }) {
  const { signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    setBusy(true);
    const { error } = await signUp(email, password, name);
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Account created — check your inbox to verify your email, then sign in.");
    onSwitch();
  };

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <Field label="Full name" required value={name} onChange={(e)=>setName(e.target.value)} autoComplete="name" />
      <Field label="Work email" type="email" required value={email} onChange={(e)=>setEmail(e.target.value)} autoComplete="email" />
      <Field label="Password" type="password" required value={password} onChange={(e)=>setPassword(e.target.value)} autoComplete="new-password" />
      <button disabled={busy} className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-primary text-[13px] font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60">
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <>Create account <ArrowRight className="h-3.5 w-3.5" /></>}
      </button>
      <p className="text-[11px] text-muted-foreground">
        By creating an account you agree to AtomGoal's Terms and Privacy Policy.
      </p>
    </form>
  );
}

// suppress unused import warning
void redirect;
