import { Bell, Search, Sparkles } from "lucide-react";
import { type SubmitEvent, useState } from "react";
import { toast } from "sonner";
import { BookCover } from "@/components/shared/BookCover";
import { FormField } from "@/components/shared/FormField";
import { LibrarySelect } from "@/components/shared/LibrarySelect";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel } from "@/components/shared/Panel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { LivroCard } from "@/features/recomendacoes/LivroCard";
import { ALL_LIBRARIES } from "@/lib/constants";
import { normalizeText } from "@/lib/formatters";
import { books } from "@/mocks/library";
import { useLibraryStore } from "@/stores/library-store";

export function BuscarLivro({ initial = "" }: { initial?: string }) {
  const copies = useLibraryStore((state) => state.copies);
  const alerts = useLibraryStore((state) => state.alerts);
  const toggleAlert = useLibraryStore((state) => state.toggleAlert);
  const [query, setQuery] = useState(initial);
  const [library, setLibrary] = useState(ALL_LIBRARIES);
  const [filter, setFilter] = useState({
    query: initial,
    library: ALL_LIBRARIES,
  });
  const results = books.filter(
    (book) =>
      normalizeText(`${book.title} ${book.author}`).includes(
        normalizeText(filter.query),
      ) &&
      copies.some(
        (copy) =>
          copy.book === book.id &&
          (filter.library === ALL_LIBRARIES || copy.library === filter.library),
      ),
  );
  const free = (id: number) =>
    copies.filter(
      (copy) =>
        copy.book === id &&
        copy.free &&
        (filter.library === ALL_LIBRARIES || copy.library === filter.library),
    );
  const related =
    results.length === 1 && !free(results[0].id).length
      ? books.filter(
          (book) =>
            book.id !== results[0].id &&
            book.author === results[0].author &&
            free(book.id).length,
        )
      : [];
  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFilter({ query, library });
  };
  return (
    <>
      <PageHeader
        title="Busca"
        description="Encontre sua próxima leitura em toda a rede de bibliotecas."
        breadcrumb="Acervo / Busca"
      />
      <Panel className="p-4 mb-6">
        <form className="flex flex-wrap gap-4 items-end" onSubmit={submit}>
          <div className="flex-[2] min-w-48">
            <FormField label="Nome do livro">
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Título ou autor"
              />
            </FormField>
          </div>
          <div className="flex-1 min-w-40">
            <FormField label="Biblioteca">
              <LibrarySelect value={library} onChange={setLibrary} />
            </FormField>
          </div>
          <Button>
            <Search size={16} />
            Buscar livros
          </Button>
        </form>
      </Panel>
      <div className="flex justify-between mb-3">
        <b>Resultado para “{filter.query}”</b>
        <span className="sub">{results.length} livros encontrados</span>
      </div>
      <div className="space-y-4">
        {results.map((book) => (
          <Panel
            key={book.id}
            className="p-5 flex flex-wrap items-center gap-5"
          >
            <div className="scale-110 origin-left mr-2">
              <BookCover id={book.id} />
            </div>
            <div className="flex-1 min-w-40">
              <h2 className="text-xl font-semibold">{book.title}</h2>
              <p className="sub mt-1 mb-3">{book.author}</p>
              <Badge tone="gray">Literatura brasileira</Badge>
              <p className="sub mt-3">
                Uma obra clássica da literatura brasileira.
              </p>
              <p className="sub mt-2">
                {[
                  ...new Set(
                    copies
                      .filter((copy) => copy.book === book.id)
                      .map((copy) => copy.library),
                  ),
                ].join(" · ")}
              </p>
            </div>
            <div className="w-56 text-center space-y-3">
              <Badge tone={free(book.id).length ? "green" : "orange"}>
                {free(book.id).length} exemplares livres
              </Badge>
              <p className="sub">
                {free(book.id).length
                  ? "Disponível para empréstimo."
                  : "Todos os exemplares estão emprestados."}
              </p>
              {!free(book.id).length && (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    toggleAlert(book.id);
                    toast.success(
                      alerts.includes(book.id)
                        ? "Aviso cancelado"
                        : "Aviso registrado nesta demonstração",
                    );
                  }}
                >
                  <Bell size={16} />
                  {alerts.includes(book.id)
                    ? "Cancelar aviso"
                    : "Avise-me quando disponível"}
                </Button>
              )}
              {free(book.id).length > 0 && (
                <div className="sub">
                  {[...new Set(free(book.id).map((copy) => copy.library))].join(
                    " · ",
                  )}
                </div>
              )}
            </div>
          </Panel>
        ))}
      </div>
      {!results.length && (
        <Panel className="p-10 text-center sub">Nenhum livro encontrado.</Panel>
      )}
      {related.length > 0 && (
        <div className="bg-[#eaf1f9] rounded-lg border border-line p-4 mt-5">
          <div className="flex gap-3 items-center mb-5 text-primary">
            <Sparkles size={24} />
            <div>
              <h2 className="font-semibold text-lg">
                Recomendações similares disponíveis
              </h2>
              <p className="sub">
                Enquanto você espera, descubra outras obras do mesmo autor.
              </p>
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {related.map((book) => (
              <LivroCard
                key={book.id}
                id={book.id}
                reason="Mesmo autor"
                library={filter.library}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
