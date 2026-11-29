import { Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BookName } from "@/components/shared/BookName";
import { FormField } from "@/components/shared/FormField";
import { LibrarySelect } from "@/components/shared/LibrarySelect";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel, SectionTitle } from "@/components/shared/Panel";
import { StatCard, StatsGrid } from "@/components/shared/StatCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Table } from "@/components/ui/Table";
import { ALL_LIBRARIES } from "@/lib/constants";
import { formatDecimal } from "@/lib/formatters";
import { books } from "@/mocks/library";
import { useLibraryStore } from "@/stores/library-store";

export function Giro() {
  const [library, setLibrary] = useState(ALL_LIBRARIES);
  const [book, setBook] = useState("Todas as obras");
  const [start, setStart] = useState("2026-11-01");
  const [end, setEnd] = useState("2026-11-28");
  const [type, setType] = useState("Ambos");
  const [filter, setFilter] = useState({ library, book, start, end, type });
  const copies = useLibraryStore((state) => state.copies);
  const days = Math.max(
    0,
    (Math.min(Date.parse(filter.end), Date.parse("2026-11-28")) -
      Math.max(Date.parse(filter.start), Date.parse("2026-11-01"))) /
      86400000 +
      1,
  );
  const rows = books
    .slice(0, 6)
    .filter(
      (item) => filter.book === "Todas as obras" || item.title === filter.book,
    )
    .map((item) => {
      const copyCount =
        filter.library === ALL_LIBRARIES
          ? item.total
          : copies.filter(
              (copy) =>
                copy.book === item.id && copy.library === filter.library,
            ).length;
      const scale =
        (days / 28) *
        (filter.library === ALL_LIBRARIES ? 1 : copyCount / item.total);
      const consults =
        filter.type === "Empréstimos" ? 0 : Math.round(item.consults * scale);
      const loans =
        filter.type === "Consultas" ? 0 : Math.round(item.loans * scale);
      return {
        ...item,
        copyCount,
        consults,
        loans,
        totalMoves: consults + loans,
      };
    });
  const consults = rows.reduce((sum, item) => sum + item.consults, 0);
  const loans = rows.reduce((sum, item) => sum + item.loans, 0);
  const copiesCount = rows.reduce((sum, item) => sum + item.copyCount, 0);
  return (
    <>
      <PageHeader
        title="Giro"
        description="Analise a utilização do acervo e acompanhe o giro por obra."
        breadcrumb="Circulação / Giro"
      />
      <StatsGrid>
        <StatCard
          label="Total de Consultas/Empréstimos"
          value={consults + loans}
          description={`${consults} consultas · ${loans} empréstimos`}
        />
        <StatCard
          label="Total de Exemplares"
          value={copiesCount}
          description="Exemplares das obras no período"
        />
        <StatCard
          dark
          label="Índice de Giro"
          value={formatDecimal(
            copiesCount ? (consults + loans) / copiesCount : 0,
          )}
          description={`${consults + loans} movimentações / ${copiesCount} exemplares`}
        />
      </StatsGrid>
      <Panel className="p-4 mb-5">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <FormField label="Biblioteca">
            <LibrarySelect value={library} onChange={setLibrary} />
          </FormField>
          <FormField label="Livro">
            <Select
              value={book}
              onChange={setBook}
              options={[
                "Todas as obras",
                ...books.slice(0, 6).map((item) => item.title),
              ]}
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
              onChange={setType}
              options={["Ambos", "Consultas", "Empréstimos"]}
            />
          </FormField>
        </div>
        <div className="flex justify-between items-center mt-3 gap-3">
          <span className="sub">
            Giro = total de consultas ou empréstimos / total de exemplares. Em
            Ambos, os dois tipos são somados.
          </span>
          <Button
            onClick={() =>
              start && end && start <= end
                ? setFilter({ library, book, start, end, type })
                : toast.error("Informe um período válido")
            }
          >
            <Search size={14} />
            Aplicar filtros
          </Button>
        </div>
      </Panel>
      <Panel>
        <SectionTitle
          title="Detalhamento por obra"
          extra={`${rows.length} obras · ${filter.start} a ${filter.end}`}
        />
        <Table
          headers={[
            "Livro",
            "Consultas",
            "Empréstimos",
            "Total",
            "Exemplares",
            "Índice de Giro",
          ]}
        >
          {rows.map((item) => (
            <tr key={item.id}>
              <td>
                <BookName id={item.id} />
              </td>
              <td>{item.consults}</td>
              <td>{item.loans}</td>
              <td className="font-semibold">{item.totalMoves}</td>
              <td>{item.copyCount}</td>
              <td>
                <Badge>
                  {formatDecimal(
                    item.copyCount ? item.totalMoves / item.copyCount : 0,
                  )}
                </Badge>
              </td>
            </tr>
          ))}
          <tr className="bg-canvas font-semibold text-primary">
            <td>Total do período</td>
            <td>{consults}</td>
            <td>{loans}</td>
            <td>{consults + loans}</td>
            <td>{copiesCount}</td>
            <td>
              {formatDecimal(
                copiesCount ? (consults + loans) / copiesCount : 0,
              )}
            </td>
          </tr>
        </Table>
        <div className="p-4 sub">
          Mostrando todas as {rows.length} obras encontradas
        </div>
      </Panel>
    </>
  );
}
