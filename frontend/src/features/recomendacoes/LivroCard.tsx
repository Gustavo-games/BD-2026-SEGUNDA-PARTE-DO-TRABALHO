import { ArrowRight, Check, Sparkles } from "lucide-react";
import { useNavigate } from "react-router";
import type { ActiveCopiesDto } from "@/api/library-api";
import { BookCover } from "@/components/shared/BookCover";
import { Panel } from "@/components/shared/Panel";
import { ALL_LIBRARIES } from "@/lib/constants";
import type { Recommendation } from "@/types/library";

export function LivroCard({
  recommendation,
  reason,
  library,
  availability,
}: {
  recommendation: Recommendation;
  reason: string;
  library: string;
  availability: ActiveCopiesDto[];
}) {
  const navigate = useNavigate();
  const available = availability.filter(
    (item) =>
      library === ALL_LIBRARIES || item.biblioteca === library,
  );
  const count = available.reduce(
    (sum, item) => sum + Number(item.exemplares_ativos),
    0,
  );

  return (
    <Panel className="p-4 flex flex-col gap-3">
      <div className="flex gap-4">
        <BookCover title={recommendation.title} />
        <div className="flex flex-col gap-3">
          <b>{recommendation.title}</b>
          <span className="sub">ISBN: {recommendation.isbn}</span>
          <span className="sub">Recomendação personalizada</span>
        </div>
      </div>
      <div className="border-t border-line pt-3">
        <div className="bg-primary-soft text-primary p-3 rounded text-xs flex gap-2 items-center">
          <Sparkles size={15} />
          {reason}
        </div>
      </div>
      <span className="text-emerald-700 text-xs flex gap-2 items-center">
        <Check size={15} />
        {count} exemplares livres
      </span>
      <div className="flex items-center justify-between">
        <span className="sub">
          {available.map((item) => item.biblioteca).join(" e ") ||
            "Sem disponibilidade"}
        </span>
        <button
          aria-label={`Ver ${recommendation.title}`}
          className="text-primary"
          onClick={() =>
            navigate(
              `/usuario/busca?q=${encodeURIComponent(recommendation.title)}`,
            )
          }
        >
          <ArrowRight size={18} />
        </button>
      </div>
    </Panel>
  );
}
