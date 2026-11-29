import { ArrowRight, Check, Sparkles } from "lucide-react";
import { useNavigate } from "react-router";
import { BookCover } from "@/components/shared/BookCover";
import { Panel } from "@/components/shared/Panel";
import { ALL_LIBRARIES } from "@/lib/constants";
import { books } from "@/mocks/library";
import { useLibraryStore } from "@/stores/library-store";
export function LivroCard({
  id,
  reason,
  library,
}: {
  id: number;
  reason: string;
  library: string;
}) {
  const copies = useLibraryStore((state) => state.copies);
  const navigate = useNavigate();
  const free = copies.filter(
    (copy) =>
      copy.book === id &&
      copy.free &&
      (library === ALL_LIBRARIES || copy.library === library),
  );
  return (
    <Panel className="p-4 flex flex-col gap-3">
      <div className="flex gap-4">
        <BookCover id={id} />
        <div className="flex flex-col gap-3">
          <b>{books[id].title}</b>
          <span className="sub">{books[id].author}</span>
          <span className="sub">Literatura brasileira</span>
        </div>
      </div>
      <div className="border-t border-line pt-3">
        <div className="bg-[#eaf1f9] text-primary p-3 rounded text-xs flex gap-2 items-center">
          <Sparkles size={15} />
          {reason}
        </div>
      </div>
      <span className="text-emerald-700 text-xs flex gap-2 items-center">
        <Check size={15} />
        {free.length} exemplares livres
      </span>
      <div className="flex items-center justify-between">
        <span className="sub">
          {[...new Set(free.map((copy) => copy.library))].join(" e ")}
        </span>
        <button
          aria-label={`Ver ${books[id].title}`}
          className="text-primary"
          onClick={() =>
            navigate(`/usuario/busca?q=${encodeURIComponent(books[id].title)}`)
          }
        >
          <ArrowRight size={18} />
        </button>
      </div>
    </Panel>
  );
}
