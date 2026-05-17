// Goal progress scoring per BRD
export type UomType = "min" | "max" | "timeline" | "zero" | "percentage";

export function computeScore(uom: UomType, target: number, achievement: number, dueAt?: Date | null, completedAt?: Date | null): number {
  if (target == null) return 0;
  switch (uom) {
    case "min":
      if (target === 0) return achievement > 0 ? 100 : 0;
      return Math.max(0, Math.min(150, (achievement / target) * 100));
    case "max":
      if (achievement === 0) return target === 0 ? 100 : 0;
      return Math.max(0, Math.min(150, (target / achievement) * 100));
    case "percentage":
      return Math.max(0, Math.min(150, achievement));
    case "zero":
      return achievement === 0 ? 100 : 0;
    case "timeline": {
      if (!dueAt || !completedAt) return 0;
      return completedAt.getTime() <= dueAt.getTime() ? 100 : 0;
    }
    default:
      return 0;
  }
}

export const THRUST_AREAS = [
  "Business Growth",
  "Customer Excellence",
  "Operational Efficiency",
  "Innovation & Product",
  "People Development",
  "Quality & Compliance",
  "Financial Performance",
] as const;

export const UOM_OPTIONS: { value: UomType; label: string; hint: string }[] = [
  { value: "max", label: "Maximize", hint: "Higher achievement = better (e.g. revenue)" },
  { value: "min", label: "Minimize", hint: "Lower achievement = better (e.g. defect rate)" },
  { value: "percentage", label: "Percentage", hint: "Track as % completion" },
  { value: "timeline", label: "Timeline", hint: "Meet a deadline" },
  { value: "zero", label: "Zero-tolerance", hint: "Target must remain zero" },
];

export const MAX_GOALS = 8;
export const MIN_WEIGHTAGE = 10;
export const TOTAL_WEIGHTAGE = 100;
