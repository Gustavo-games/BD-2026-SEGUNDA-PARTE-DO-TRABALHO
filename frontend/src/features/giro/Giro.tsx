import { Search } from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { toBook, toGiroRow, toLibrary } from "@/api/adapters";
import { libraryApi } from "@/api/library-api";
import { BookName } from "@/components/shared/BookName";
import { FormField } from "@/components/shared/FormField";
import { LibrarySelect } from "@/components/shared/LibrarySelect";
import { LoadingIndicator, LoadingTableRow } from "@/components/shared/LoadingIndicator";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel, SectionTitle } from "@/components/shared/Panel";
import { StatCard, StatsGrid } from "@/components/shared/StatCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Table } from "@/components/ui/Table";
import { useApi } from "@/hooks/use-api";
import { ALL_LIBRARIES } from "@/lib/constants";
import { formatDecimal } from "@/lib/formatters";

type GiroType = "Ambos" | "Consultas" | "Empréstimos";

export function Giro() {
  const [library, setLibrary] = useState(ALL_LIBRARIES);
  const [book, setBook] = useState("Todas as obras");
  const [start, setStart] = useState("2026-11-01");
  const [end, setEnd] = useState("2026-11-28");
  const [type, setType] = useState<GiroType>("Ambos");
  const [filter, setFilter] = useState({ library, book, start, end, type });

  const loadLibraries = useCallback(
    async () => (await libraryApi.getLibraries()).map(toLibrary),
    [],
  );
  const loadBooks = useCallback(
    async () => (await libraryApi.getBooks()).map(toBook),
    [],
  );
  const loadRows = useCallback(
    async () =>
      (
        await libraryApi.getGiroRows({
          library:
            filter.library === ALL_LIBRARIES ? undefined : filter.library,
          book: filter.book === "Todas as obras" ? undefined : filter.book,
          start: filter.start,
          end: filter.end,
          type: filter.type,
        })
      ).map(toGiroRow),
    [filter],
  );
  const { data: libraries = [], loading: librariesLoading } = useApi(loadLibraries);
  const { data: books = [], loading: booksLoading } = useApi(loadBooks);
  const { data: rows = [], loading, error } = useApi(loadRows);
  const consultations = rows.reduce(
    (sum, item) => sum + item.consultations,
    0,
  );
  const loans = rows.reduce((sum, item) => sum + item.loans, 0);
  const copies = rows.reduce((sum, item) => sum + item.copies, 0);
  const total = consultations + loans;

  return (
    <>
      <PageHeader
        title="Giro"
        description="Analise a utilização do acervo e acompanhe o giro por obra."
      />
      <StatsGrid>
        <StatCard
          loading={loading}
          label="Total de Consultas/Empréstimos"
          value={total}
          description={`${consultations} consultas · ${loans} empréstimos`}
        />
        <StatCard
          loading={loading}
          label="Total de Exemplares"
          value={copies}
          description="Exemplares das obras no período"
        />
        <StatCard
          dark
          loading={loading}
          label="Índice de Giro"
          value={formatDecimal(copies ? total / copies : 0)}
          description={`${total} movimentações / ${copies} exemplares`}
        />
      </StatsGrid>
      <Panel className="p-4 mb-5">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <FormField label="Biblioteca">
            <LibrarySelect
              libraries={libraries}
              value={library}
              onChange={setLibrary}
              loading={librariesLoading}
            />
          </FormField>
          <FormField label="Livro">
            <Select
              value={book}
              onChange={setBook}
              options={
                booksLoading
                  ? ["Carregando..."]
                  : ["Todas as obras", ...books.map((item) => item.title)]
              }
              disabled={booksLoading}
            />
          </FormField>
          <FormField label="Data início">
            <input
              type="date"
              value={start}
              onChange={(event) => setStart(event.target.value)}
            />
          </FormField>
          <FormField label="Data fim">
            <input
              type="date"
              value={end}
              onChange={(event) => setEnd(event.target.value)}
            />
          </FormField>
          <FormField label="Tipo">
            <Select
              value={type}
              onChange={(value) => setType(value as GiroType)}
              options={["Ambos", "Consultas", "Empréstimos"]}
            />
          </FormField>
        </div>
        <div className="flex justify-between items-center mt-3 gap-3">
          <span className="sub">
            Giro = total de consultas ou empréstimos / total de exemplares.
          </span>
          <Button
            onClick={() => {
              if (!start || !end || start > end) {
                toast.error("Informe um período válido");
                return;
              }
              setFilter({ library, book, start, end, type });
            }}
          >
            <Search size={14} />
            Aplicar filtros
          </Button>
        </div>
      </Panel>
      {error && (
        <Panel className="p-4 mb-4 text-red-600">
          Não foi possível carregar os dados de giro: {error.message}
        </Panel>
      )}
      <Panel>
        <SectionTitle
          title="Detalhamento por obra"
          extra={
            loading ? (
              <LoadingIndicator label="Carregando" />
            ) : (
              `${rows.length} registros`
            )
          }
        />
        <Table
          headers={[
            "Livro",
            "Biblioteca",
            "Consultas",
            "Empréstimos",
            "Total",
            "Exemplares",
            "Índice de Giro",
          ]}
        >
          {loading ? (
            <LoadingTableRow colSpan={7} />
          ) : (
            <>
              {rows.map((item, index) => (
                <tr key={`${item.title}-${item.library}-${index}`}>
                  <td><BookName title={item.title} /></td>
                  <td>{item.library}</td>
                  <td>{item.consultations}</td>
                  <td>{item.loans}</td>
                  <td className="font-semibold">{item.total}</td>
                  <td>{item.copies}</td>
                  <td><Badge>{formatDecimal(item.turnover)}</Badge></td>
                </tr>
              ))}
              <tr className="bg-canvas font-semibold text-primary">
                <td>Total do período</td>
                <td>—</td>
                <td>{consultations}</td>
                <td>{loans}</td>
                <td>{total}</td>
                <td>{copies}</td>
                <td>{formatDecimal(copies ? total / copies : 0)}</td>
              </tr>
            </>
          )}
        </Table>
        <div className="p-4 sub">
          {loading ? (
            <LoadingIndicator label="Carregando dados..." />
          ) : (
            `${rows.length} registros encontrados`
          )}
        </div>
      </Panel>
    </>
  );
}
