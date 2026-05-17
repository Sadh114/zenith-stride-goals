import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/app/settings")({ component: Settings });

function Settings() {
  const { user, roles } = useAuth();
  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <h1 className="text-xl font-semibold tracking-tight">Settings</h1>
      <div className="mt-6 rounded-xl border border-border bg-card p-5">
        <h2 className="text-[13px] font-semibold">Account</h2>
        <dl className="mt-3 grid grid-cols-[140px_1fr] gap-y-2 text-[13px]">
          <dt className="text-muted-foreground">Email</dt><dd>{user?.email}</dd>
          <dt className="text-muted-foreground">User ID</dt><dd className="font-mono text-[12px]">{user?.id}</dd>
          <dt className="text-muted-foreground">Roles</dt><dd>{roles.join(", ") || "—"}</dd>
        </dl>
      </div>
    </div>
  );
}
