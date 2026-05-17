import { createFileRoute } from "@tanstack/react-router";
import { Clock } from "lucide-react";

export const Route = createFileRoute("/app/checkins")({ component: () => (
  <Placeholder title="Quarterly Check-ins" body="Phase windows for Q1–Q4 plus mid-year. Coming in the next build pass — schema and progress engine are already in place." />
)});

function Placeholder({ title, body }: { title: string; body: string }) {
  return (
    <div className="mx-auto max-w-3xl px-6 py-20 text-center">
      <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-accent text-accent-foreground"><Clock className="h-4 w-4" /></div>
      <h1 className="mt-4 text-xl font-semibold tracking-tight">{title}</h1>
      <p className="mx-auto mt-2 max-w-md text-[13.5px] text-muted-foreground">{body}</p>
    </div>
  );
}
