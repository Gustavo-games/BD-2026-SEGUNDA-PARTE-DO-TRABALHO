import { LibrarySelect } from "@/components/shared/LibrarySelect";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel } from "@/components/shared/Panel";
import { ALL_LIBRARIES } from "@/lib/constants";
import { useLibraryStore } from "@/stores/library-store";
import { useState } from "react";
import { LivroCard } from "./LivroCard";
export function Recomendacoes() {
  const [library, setLibrary] = useState(ALL_LIBRARIES);
  const copies = useLibraryStore((state) => state.copies);
  const ids = [5, 6, 7, 8, 9, 10].filter((id) =>
    copies.some(
      (copy) =>
        copy.book === id &&
        copy.free &&
        (library === ALL_LIBRARIES || copy.library === library),
    ),
  );
  return (
    <>
      <PageHeader
        title="Recomendados para você com base no seu histórico"
        description="Novas histórias a partir dos autores e livros que já passaram pela sua estante."
        breadcrumb="Acervo / Recomendações"
      />
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div className="flex gap-5 items-center">
          <b>{ids.length} sugestões para você</b>
          <span className="text-emerald-700 text-xs">
            Disponíveis para empréstimo
          </span>
        </div>
        <div className="w-64">
          <LibrarySelect value={library} onChange={setLibrary} />
        </div>
      </div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {ids.map((id) => (
          <LivroCard
            key={id}
            id={id}
            library={library}
            reason={`Porque você leu ${id <= 7 ? "Dom Casmurro" : id === 9 ? "A paixão segundo G.H." : "Vidas secas"}`}
          />
        ))}
      </div>
      {!ids.length && (
        <Panel className="p-8 text-center sub">
          Nenhuma recomendação disponível nesta biblioteca.
        </Panel>
      )}
    </>
  );
}
