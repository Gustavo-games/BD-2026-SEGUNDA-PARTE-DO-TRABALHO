import type { ReactNode } from "react";
type Tone = "blue" | "red" | "green" | "orange" | "gray";
export function Badge({
  children,
  tone = "blue",
}: {
  children: ReactNode;
  tone?: Tone;
}) {
  const tones = {
    blue: "bg-primary-soft text-primary",
    red: "bg-[#fce9ed] text-red-600",
    green: "bg-emerald-50 text-emerald-700",
    orange: "bg-orange-50 text-orange-700",
    gray: "bg-slate-100 text-muted",
  };
  return <span className={`tag ${tones[tone]}`}>{children}</span>;
}
