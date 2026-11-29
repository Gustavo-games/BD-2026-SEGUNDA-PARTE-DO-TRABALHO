import { BookOpen } from "lucide-react";

export function BookCover({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="relative w-[72px] aspect-[2/3] shrink-0 rounded-sm border-4 border-[#e5dfd2] bg-primary shadow-sm flex flex-col justify-between p-1.5 text-center text-[#f3e7c6] font-serif">
      <span className="text-[7px] uppercase tracking-wide">
        {subtitle ?? "Biblioteca"}
      </span>

      <div className="border-y border-[#e5d6ab]/60 py-2">
        <BookOpen size={20} className="mx-auto opacity-70" />
        <div className="text-[11px] leading-tight mt-1">{title}</div>
      </div>

      <span className="text-[6px] tracking-widest">ACERVO</span>
    </div>
  );
}
