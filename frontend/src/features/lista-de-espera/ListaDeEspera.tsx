import { Plus, Trash2 } from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import {
  toBook,
  toLibrary,
  toQueueEntry,
  toQueueRanking,
} from "@/api/adapters";
import { libraryApi } from "@/api/library-api";
import { BookName } from "@/components/shared/BookName";
import { EmptyTable } from "@/components/shared/EmptyTable";
import { FormField } from "@/components/shared/FormField";
import { LibrarySelect } from "@/components/shared/LibrarySelect";
import { LoadingIndicator, LoadingTableRow } from "@/components/shared/LoadingIndicator";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel, SectionTitle } from "@/components/shared/Panel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Table } from "@/components/ui/Table";
import { useApi } from "@/hooks/use-api";
import { ALL_LIBRARIES } from "@/lib/constants";

export function ListaDeEspera() {
  const [book, setBook] = useState("");
  const [cpf, setCpf] = useState("");
  const [library, setLibrary] = useState("");
  const [rankLibrary, setRankLibrary] = useState(ALL_LIBRARIES);
  const [limit, setLimit] = useState("5");
  const [rank, setRank] = useState({ library: ALL_LIBRARIES, limit: 5 });
  const [page, setPage] = useState(0);

  const loadLibraries = useCallback(
    async () => (await libraryApi.getLibraries()).map(toLibrary),
    [],
  );
  const loadBooks = useCallback(
    async () => (await libraryApi.getBooks()).map(toBook),
    [],
  );
  const {
    data: libraries = [],
    loading: librariesLoading,
    error: librariesError,
  } = useApi(loadLibraries);
  const {
    data: books = [],
    loading: booksLoading,
    error: booksError,
  } = useApi(loadBooks);

  const selectedLibrary = library || libraries[0]?.name || "";
  const selectedBook = book || books[0]?.title || "";
  const libraryId = libraries.find(
    (item) => item.name === selectedLibrary,
  )?.id;
  const rankLibraryId = libraries.find(
    (item) => item.name === rank.library,
  )?.id;
  const loadQueue = useCallback(
    async () =>
      libraryId
        ? (await libraryApi.getQueue(libraryId)).map(toQueueEntry)
        : [],
    [libraryId],
  );
  const loadRanking = useCallback(
    async () =>
      (
        await libraryApi.getQueueRanking(rankLibraryId, rank.limit)
      ).map(toQueueRanking),
    [rank.limit, rankLibraryId],
  );
  const {
    data: waits = [],
    loading: waitsLoading,
    error: waitsError,
    reload: reloadQueue,
  } = useApi(loadQueue);
  const {
    data: ranking = [],
    loading: rankingLoading,
    error: rankingError,
    reload: reloadRanking,
  } = useApi(loadRanking);
  const error = librariesError ?? booksError ?? waitsError ?? rankingError;

  return (
    <>
      <PageHeader
        title="Fila de Espera"
        description="Gerencie reservas e identifique os livros mais disputados da rede."
      />
      {error && (
        <Panel className="p-4 mb-4 text-red-600">
          Não foi possível carregar a fila: {error.message}
        </Panel>
      )}
      <div className="grid lg:grid-cols-[2fr_1fr] gap-4">
        <div className="space-y-4">
          <Panel className="p-4">
            <h2 className="font-semibold">Adicionar à fila</h2>
            <p className="sub mt-1 mb-4">
              Reserve uma obra para um usuário da biblioteca.
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              <FormField label="Livro">
                <Select
                  value={selectedBook}
                  onChange={setBook}
                  options={booksLoading ? ["Carregando..."] : books.map((item) => item.title)}
                  disabled={booksLoading}
                />
              </FormField>
              <FormField label="CPF do usuário">
                <input
                  placeholder="Digite o CPF"
                  value={cpf}
                  onChange={(event) => setCpf(event.target.value)}
                />
              </FormField>
              <FormField label="Biblioteca">
                <LibrarySelect
                  libraries={libraries}
                  value={selectedLibrary}
                  onChange={setLibrary}
                  includeAll={false}
                  loading={librariesLoading}
                />
              </FormField>
            </div>
            <div className="flex justify-between items-center gap-3 mt-4">
              <span className="sub">
                A posição será definida pela ordem de entrada no servidor.
              </span>
              <Button
                disabled={!selectedBook || !cpf.trim() || !libraryId}
                onClick={async () => {
                  const selected = books.find(
                    (item) => item.title === selectedBook,
                  );
                  if (!selected || !libraryId || !cpf.trim()) return;
                  try {
                    await libraryApi.addToQueue(
                      libraryId,
                      selected.isbn,
                      cpf.trim(),
                    );
                    setCpf("");
                    reloadQueue();
                    toast.success("Usuário adicionado à fila");
                  } catch {
                    toast.error("Não foi possível adicionar à fila");
                  }
                }}
              >
                <Plus size={15} />
                Adicionar à fila
              </Button>
            </div>
          </Panel>
          <Panel>
            <SectionTitle
              title={`Fila atual · ${waits.length}`}
              description="Ordem de entrada por livro e biblioteca"
            />
            <Table
              headers={["Livro", "Usuário", "Biblioteca", "Data/Hora", "Posição", "Ação"]}
            >
              {waitsLoading && <LoadingTableRow colSpan={6} label="Carregando fila..." />}
              {!waitsLoading && waits.slice(page * 5, page * 5 + 5).map((wait, index) => (
                <tr key={`${wait.title}-${wait.person}-${wait.enteredAt}`}>
                  <td><BookName title={wait.title} /></td>
                  <td>{wait.person}</td>
                  <td>{selectedLibrary}</td>
                  <td>{new Date(wait.enteredAt).toLocaleString("pt-BR")}</td>
                  <td><Badge>{page * 5 + index + 1}º</Badge></td>
                  <td>
                    <Button
                      variant="outline"
                      className="!text-red-600"
                      disabled={!wait.isbn || !wait.cpf || !libraryId}
                      title={
                        wait.isbn && wait.cpf
                          ? "Remover da fila"
                          : "A API precisa retornar ISBN e CPF"
                      }
                      onClick={async () => {
                        if (!wait.isbn || !wait.cpf || !libraryId) return;
                        try {
                          const success = await libraryApi.removeFromQueue(
                            libraryId,
                            wait.isbn,
                            wait.cpf,
                          );
                          if (!success) throw new Error();
                          setPage(0);
                          reloadQueue();
                          reloadRanking();
                          toast.success("Removido da fila");
                        } catch {
                          toast.error("Não foi possível remover da fila");
                        }
                      }}
                    >
                      <Trash2 size={13} />
                      Remover
                    </Button>
                  </td>
                </tr>
              ))}
              {!waitsLoading && !waits.length && <EmptyTable />}
            </Table>
            <Pagination
              count={waits.length}
              page={page}
              setPage={setPage}
              size={5}
            />
          </Panel>
        </div>
        <Panel className="p-4">
          <h2 className="font-semibold">Ranking de Maiores Filas</h2>
          <p className="sub mt-1 mb-5">Os livros mais disputados da rede.</p>
          <FormField label="Biblioteca">
            <LibrarySelect
              libraries={libraries}
              value={rankLibrary}
              onChange={setRankLibrary}
              loading={librariesLoading}
            />
          </FormField>
          <div className="flex items-end gap-3 mt-4">
            <FormField label="Quantidade de livros">
              <input
                type="number"
                min="1"
                max="20"
                value={limit}
                onChange={(event) => setLimit(event.target.value)}
              />
            </FormField>
            <Button
              className="flex-1"
              onClick={() =>
                setRank({
                  library: rankLibrary,
                  limit: Math.max(1, Math.min(20, Number(limit) || 5)),
                })
              }
            >
              Atualizar ranking
            </Button>
          </div>
          <div className="flex justify-between sub text-[10px] mt-6">
            <span>TOP {rank.limit} LIVROS</span>
            <span>AGUARDANDO</span>
          </div>
          {rankingLoading && (
            <div className="py-10 text-center text-muted">
              <LoadingIndicator label="Carregando ranking..." size={20} />
            </div>
          )}
          {!rankingLoading && ranking.map((item, index) => (
            <div key={`${item.title}-${index}`} className="flex gap-3 py-4">
              <div><Badge>{String(index + 1).padStart(2, "0")}</Badge></div>
              <div className="flex-1">
                <div className="flex justify-between gap-2">
                  <BookName title={item.title} />
                  <b className="text-primary">{item.count}</b>
                </div>
                <div className="h-1 bg-slate-100 rounded mt-3">
                  <div
                    className="h-1 rounded bg-[#7c9fc8]"
                    style={{
                      width: `${ranking[0] ? (item.count / ranking[0].count) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
          <div className="border-t border-line pt-4 text-primary font-semibold text-xs">
            {rankingLoading ? (
              <LoadingIndicator label="Carregando ranking..." />
            ) : (
              `${ranking.reduce((sum, item) => sum + item.count, 0)} pessoas aguardando`
            )}
          </div>
        </Panel>
      </div>
    </>
  );
}
