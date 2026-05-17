import { createFileRoute } from "@tanstack/react-router";
import { BarChart3 } from "lucide-react";

export const Route = createFileRoute("/app/analytics")({ component: () => (
  <div className="mx-auto max-w-3xl px-6 py-20 text-center">
    <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-accent text-accent-foreground"><BarChart3 className="h-4 w-4" /></div>
    <h1 className="mt-4 text-xl font-semibold tracking-tight">Analytics</h1>
    <p className="mx-auto mt-2 max-w-md text-[13.5px] text-muted-foreground">QoQ trends, heatmaps, and manager-effectiveness panels arrive in the next pass.</p>
  </div>
)});
