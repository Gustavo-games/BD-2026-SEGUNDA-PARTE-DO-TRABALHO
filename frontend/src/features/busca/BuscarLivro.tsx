import { Bell, Search } from "lucide-react";
import {
  type SubmitEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";
import { toBook, toLibrary } from "@/api/adapters";
import { type ActiveCopiesDto, libraryApi } from "@/api/library-api";
import { BookCover } from "@/components/shared/BookCover";
import { FormField } from "@/components/shared/FormField";
import { LibrarySelect } from "@/components/shared/LibrarySelect";
import { LoadingIndicator } from "@/components/shared/LoadingIndicator";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel } from "@/components/shared/Panel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useApi } from "@/hooks/use-api";
import { ALL_LIBRARIES } from "@/lib/constants";
import { normalizeText } from "@/lib/formatters";

export function BuscarLivro({ initial = "" }: { initial?: string }) {
  const loadBooks = useCallback(
    async () => (await libraryApi.getBooks()).map(toBook),
    [],
  );
  const loadLibraries = useCallback(
    async () => (await libraryApi.getLibraries()).map(toLibrary),
    [],
  );
  const {
    data: books = [],
    loading: booksLoading,
    error: booksError,
  } = useApi(loadBooks);
  const {
    data: libraries = [],
    loading: librariesLoading,
    error: librariesError,
  } = useApi(loadLibraries);
  const [query, setQuery] = useState(initial);
  const [library, setLibrary] = useState(ALL_LIBRARIES);
  const [filter, setFilter] = useState({
    query: initial,
    library: ALL_LIBRARIES,
  });
  const [availability, setAvailability] = useState<
    Record<string, ActiveCopiesDto[]>
  >({});
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [alerts, setAlerts] = useState<string[]>([]);

  const results = useMemo(
    () =>
      books.filter((book) =>
        normalizeText(
          `${book.title} ${book.category ?? ""} ${book.publisher ?? ""}`,
        ).includes(normalizeText(filter.query)),
      ),
    [books, filter.query],
  );

  useEffect(() => {
    let active = true;

    if (!results.length) {
      return;
    }

    Promise.resolve()
      .then(() => {
        if (active) setAvailabilityLoading(true);
        return Promise.all(
          results.map(async (book) => [
            book.isbn,
            await libraryApi.getActiveCopies(book.title),
          ] as const),
        );
      })
      .then((entries) => {
        if (active) setAvailability(Object.fromEntries(entries));
      })
      .catch(() => {
        if (active) {
          setAvailability({});
          toast.error("Não foi possível consultar a disponibilidade");
        }
      })
      .finally(() => {
        if (active) setAvailabilityLoading(false);
      });

    return () => {
      active = false;
    };
  }, [results]);

  const availableAt = (isbn: string) =>
    (availability[isbn] ?? []).filter(
      (item) =>
        filter.library === ALL_LIBRARIES ||
        item.biblioteca === filter.library,
    );
  const freeCount = (isbn: string) =>
    availableAt(isbn).reduce(
      (sum, item) => sum + Number(item.exemplares_ativos),
      0,
    );
  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFilter({ query, library });
  };
  const loading = booksLoading || librariesLoading;
  const error = booksError ?? librariesError;

  return (
    <>
      <PageHeader
        title="Busca"
        description="Encontre sua próxima leitura em toda a rede de bibliotecas."
      />
      <Panel className="p-4 mb-6">
        <form className="flex flex-wrap gap-4 items-end" onSubmit={submit}>
          <div className="flex-[2] min-w-48">
            <FormField label="Nome do livro">
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Título, categoria ou editora"
              />
            </FormField>
          </div>
          <div className="flex-1 min-w-40">
            <FormField label="Biblioteca">
              <LibrarySelect
                libraries={libraries}
                value={library}
                onChange={setLibrary}
                loading={librariesLoading}
              />
            </FormField>
          </div>
          <Button disabled={loading}>
            <Search size={16} />
            Buscar livros
          </Button>
        </form>
      </Panel>
      {error && (
        <Panel className="p-4 mb-4 text-red-600">
          Não foi possível carregar o acervo: {error.message}
        </Panel>
      )}
      <div className="flex justify-between mb-3">
        <b>Resultado para “{filter.query}”</b>
        <span className="sub">
          {loading ? (
            <LoadingIndicator label="Carregando acervo" />
          ) : (
            `${results.length} livros encontrados`
          )}
        </span>
      </div>
      <div className="space-y-4">
        {loading && (
          <Panel className="p-10 text-center text-muted">
            <LoadingIndicator label="Carregando livros..." size={20} />
          </Panel>
        )}
        {results.map((book) => {
          const available = availableAt(book.isbn);
          const count = freeCount(book.isbn);

          return (
            <Panel
              key={book.isbn}
              className="p-5 flex flex-wrap items-center gap-5"
            >
              <div className="scale-110 origin-left mr-2">
                <BookCover title={book.title} subtitle={book.category} />
              </div>
              <div className="flex-1 min-w-40">
                <h2 className="text-xl font-semibold">{book.title}</h2>
                <p className="sub mt-1 mb-3">
                  {book.publisher ?? "Editora não informada"}
                </p>
                <Badge tone="gray">{book.category ?? "Sem categoria"}</Badge>
                <p className="sub mt-3">ISBN: {book.isbn}</p>
              </div>
              <div className="w-56 text-center space-y-3">
                <Badge tone={count ? "green" : "orange"}>
                  {availabilityLoading
                    ? <LoadingIndicator label="Consultando" size={14} />
                    : `${count} exemplares livres`}
                </Badge>
                <p className="sub">
                  {availabilityLoading
                    ? "Verificando disponibilidade..."
                    : count
                    ? "Disponível para empréstimo."
                    : "Nenhum exemplar disponível."}
                </p>
                {!count && !availabilityLoading && (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      const registered = alerts.includes(book.isbn);
                      setAlerts((current) =>
                        registered
                          ? current.filter((isbn) => isbn !== book.isbn)
                          : [...current, book.isbn],
                      );
                      toast.success(
                        registered
                          ? "Aviso cancelado"
                          : "Aviso registrado localmente",
                      );
                    }}
                  >
                    <Bell size={16} />
                    {alerts.includes(book.isbn)
                      ? "Cancelar aviso"
                      : "Avise-me quando disponível"}
                  </Button>
                )}
                {count > 0 && (
                  <div className="sub">
                    {available
                      .map(
                        (item) =>
                          `${item.biblioteca} (${item.exemplares_ativos})`,
                      )
                      .join(" · ")}
                  </div>
                )}
              </div>
            </Panel>
          );
        })}
      </div>
      {!loading && !results.length && (
        <Panel className="p-10 text-center sub">Nenhum livro encontrado.</Panel>
      )}
    </>
  );
}
