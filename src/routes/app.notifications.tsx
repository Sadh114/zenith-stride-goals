import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/app/notifications")({ component: Notifications });

function Notifications() {
  const { user } = useAuth();
  const [items, setItems] = useState<{ id: string; title: string; body: string | null; created_at: string; is_read: boolean }[]>([]);
  useEffect(() => {
    if (!user) return;
    supabase.from("notifications").select("id,title,body,created_at,is_read").eq("user_id", user.id).order("created_at", { ascending: false })
      .then(({ data }) => setItems(data ?? []));
  }, [user]);

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <h1 className="text-xl font-semibold tracking-tight">Notifications</h1>
      <p className="mt-1 text-[13px] text-muted-foreground">Approvals, comments, check-in reminders, and escalations.</p>
      <div className="mt-6 rounded-xl border border-border bg-card">
        {items.length === 0 ? (
          <div className="p-12 text-center text-[13px] text-muted-foreground">
            <Bell className="mx-auto mb-2 h-4 w-4" /> You're all caught up.
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {items.map(n => (
              <li key={n.id} className="px-5 py-3">
                <p className="text-[13px] font-medium">{n.title}</p>
                {n.body && <p className="mt-0.5 text-[12.5px] text-muted-foreground">{n.body}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
