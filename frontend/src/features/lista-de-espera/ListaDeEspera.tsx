import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BookName } from "@/components/shared/BookName";
import { EmptyTable } from "@/components/shared/EmptyTable";
import { FormField } from "@/components/shared/FormField";
import { LibrarySelect } from "@/components/shared/LibrarySelect";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel, SectionTitle } from "@/components/shared/Panel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Table } from "@/components/ui/Table";
import { ALL_LIBRARIES } from "@/lib/constants";
import { books, people } from "@/mocks/library";
import { useLibraryStore } from "@/stores/library-store";

export function ListaDeEspera() {
  const waits = useLibraryStore((state) => state.waits);
  const addWait = useLibraryStore((state) => state.addWait);
  const removeWait = useLibraryStore((state) => state.removeWait);
  const [book, setBook] = useState(books[0].title);
  const [person, setPerson] = useState("");
  const [library, setLibrary] = useState("Central");
  const [date, setDate] = useState("2026-11-28T10:00");
  const [rankLibrary, setRankLibrary] = useState(ALL_LIBRARIES);
  const [limit, setLimit] = useState("5");
  const [rank, setRank] = useState({ library: ALL_LIBRARIES, limit: 5 });
  const [page, setPage] = useState(0);
  const ordered = [...waits].sort(
    (a, b) => a.date.localeCompare(b.date) || a.id - b.id,
  );
  const ranking = books
    .map((item) => ({
      ...item,
      count: waits.filter(
        (wait) =>
          wait.book === item.id &&
          (rank.library === ALL_LIBRARIES || wait.library === rank.library),
      ).length,
    }))
    .filter((item) => item.count)
    .sort((a, b) => b.count - a.count)
    .slice(0, rank.limit);
  return (
    <>
      <PageHeader
        title="Fila de Espera"
        description="Gerencie reservas e identifique os livros mais disputados da rede."
        breadcrumb="Circulação / Fila de espera"
      />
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
                  value={book}
                  onChange={setBook}
                  options={books.map((item) => item.title)}
                />
              </FormField>
              <FormField label="Usuário">
                <input
                  list="people"
                  placeholder="Busque por nome"
                  value={person}
                  onChange={(event) => setPerson(event.target.value)}
                />
                <datalist id="people">
                  {people.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
              </FormField>
              <FormField label="Biblioteca">
                <LibrarySelect
                  value={library}
                  onChange={setLibrary}
                  includeAll={false}
                />
              </FormField>
              <FormField label="Data/Hora">
                <input
                  type="datetime-local"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                />
              </FormField>
            </div>
            <div className="flex justify-between items-center gap-3 mt-4">
              <span className="sub">
                A posição será definida pela ordem de entrada.
              </span>
              <Button
                onClick={() => {
                  const bookId = books.find((item) => item.title === book)!.id;
                  if (!person.trim() || !date) {
                    toast.error("Preencha usuário e data");
                    return;
                  }
                  if (
                    waits.some(
                      (wait) =>
                        wait.book === bookId &&
                        wait.person === person.trim() &&
                        wait.library === library,
                    )
                  ) {
                    toast.error("Usuário já está nesta fila");
                    return;
                  }
                  addWait({
                    book: bookId,
                    person: person.trim(),
                    library,
                    date,
                  });
                  setPerson("");
                  toast.success("Usuário adicionado à fila");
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
              headers={[
                "Livro",
                "Usuário",
                "Biblioteca",
                "Data/Hora",
                "Posição",
                "Ação",
              ]}
            >
              {ordered.slice(page * 5, page * 5 + 5).map((wait) => (
                <tr key={wait.id}>
                  <td>
                    <BookName id={wait.book} />
                  </td>
                  <td>{wait.person}</td>
                  <td>{wait.library}</td>
                  <td>{new Date(wait.date).toLocaleString("pt-BR")}</td>
                  <td>
                    <Badge>
                      {ordered
                        .filter(
                          (item) =>
                            item.book === wait.book &&
                            item.library === wait.library,
                        )
                        .findIndex((item) => item.id === wait.id) + 1}
                      º
                    </Badge>
                  </td>
                  <td>
                    <Button
                      variant="outline"
                      className="!text-red-600"
                      onClick={() => {
                        removeWait(wait.id);
                        setPage(0);
                        toast.success("Removido da fila");
                      }}
                    >
                      <Trash2 size={13} />
                      Remover
                    </Button>
                  </td>
                </tr>
              ))}
              {!ordered.length && <EmptyTable />}
            </Table>
            <Pagination
              count={ordered.length}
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
            <LibrarySelect value={rankLibrary} onChange={setRankLibrary} />
          </FormField>
          <div className="flex items-end gap-3 mt-4">
            <FormField label="Quantidade de livros">
              <input
                type="number"
                min="1"
                max="11"
                value={limit}
                onChange={(event) => setLimit(event.target.value)}
              />
            </FormField>
            <Button
              className="flex-1"
              onClick={() =>
                setRank({
                  library: rankLibrary,
                  limit: Math.max(1, Math.min(11, Number(limit) || 5)),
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
          {ranking.map((item, index) => (
            <div key={item.id} className="flex gap-3 py-4">
              <div>
                <Badge>{String(index + 1).padStart(2, "0")}</Badge>
              </div>
              <div className="flex-1">
                <div className="flex justify-between gap-2">
                  <div>
                    <BookName id={item.id} />
                  </div>
                  <b className="text-primary">{item.count}</b>
                </div>
                <div className="h-1 bg-slate-100 rounded mt-3">
                  <div
                    className="h-1 rounded bg-[#7c9fc8]"
                    style={{
                      width: `${(item.count / ranking[0].count) * 100}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
          <div className="border-t border-line pt-4 text-primary font-semibold text-xs">
            {ranking.reduce((sum, item) => sum + item.count, 0)} pessoas
            aguardando nos {ranking.length} livros
          </div>
        </Panel>
      </div>
    </>
  );
}
