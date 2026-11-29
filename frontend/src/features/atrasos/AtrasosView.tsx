import { BookOpen, Building2, Search, Undo2, Users, Info } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { BookCover } from "@/components/shared/BookCover";
import { BookName } from "@/components/shared/BookName";
import { EmptyTable } from "@/components/shared/EmptyTable";
import { FormField } from "@/components/shared/FormField";
import { LibrarySelect } from "@/components/shared/LibrarySelect";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel, SectionTitle } from "@/components/shared/Panel";
import { StatCard, StatsGrid } from "@/components/shared/StatCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Table } from "@/components/ui/Table";
import { ALL_LIBRARIES, CURRENT_USER } from "@/lib/constants";
import { dateLabel } from "@/lib/formatters";
import { useLibraryStore } from "@/stores/library-store";

export function AtrasosView({ personal = false }: { personal?: boolean }) {
  const loans = useLibraryStore((state) => state.loans);
  const returnLoan = useLibraryStore((state) => state.returnLoan);
  const [library, setLibrary] = useState(ALL_LIBRARIES);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState({ library: ALL_LIBRARIES, query: "" });
  const [size, setSize] = useState("10");
  const [page, setPage] = useState(0);
  const [group, setGroup] = useState(false);
  const base = loans.filter(
    (loan) => !personal || loan.person === CURRENT_USER,
  );
  const activeFilter = personal ? { library, query: "" } : filter;
  const rows = useMemo(
    () =>
      base
        .filter(
          (loan) =>
            (activeFilter.library === ALL_LIBRARIES ||
              loan.library === activeFilter.library) &&
            loan.person
              .toLowerCase()
              .includes(activeFilter.query.toLowerCase()),
        )
        .sort((a, b) => b.days - a.days),
    [base, activeFilter.library, activeFilter.query],
  );
  const names = [...new Set(rows.map((loan) => loan.person))];
  return (
    <>
      <PageHeader
        title={personal ? "Meus Atrasados" : "Atrasados"}
        description={
          personal
            ? "Confira seus empréstimos pendentes e organize suas próximas devoluções."
            : "Acompanhe os empréstimos em atraso e registre as devoluções."
        }
        breadcrumb={
          personal ? "Minha conta / Meus atrasados" : "Circulação / Atrasados"
        }
      />
      <StatsGrid>
        <StatCard
          label={personal ? "Livros em atraso" : "Empréstimos em atraso"}
          value={String(base.length).padStart(2, "0")}
          description="Exemplares aguardando devolução"
          icon={<BookOpen size={18} />}
        />
        <StatCard
          label={personal ? "Maior atraso" : "Usuários com pendências"}
          value={
            personal
              ? `${Math.max(0, ...base.map((loan) => loan.days))} dias`
              : new Set(base.map((loan) => loan.person)).size
          }
          description={
            personal
              ? "Prazo de devolução vencido"
              : "Com pelo menos um empréstimo em atraso"
          }
          icon={<Users size={18} />}
        />
        <StatCard
          label={personal ? "Bibliotecas" : "Bibliotecas envolvidas"}
          value={String(
            new Set(base.map((loan) => loan.library)).size,
          ).padStart(2, "0")}
          description="Em toda a rede de bibliotecas"
          icon={<Building2 size={18} />}
        />
      </StatsGrid>
      <Panel className="p-4 mb-5">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-48">
            <FormField label="Biblioteca">
              <LibrarySelect
                value={library}
                onChange={(value) => {
                  setLibrary(value);
                  setPage(0);
                }}
              />
            </FormField>
          </div>
          {personal ? (
            <div className="flex-1 text-right sub">
              Exibindo apenas seus empréstimos
              <br />
              {CURRENT_USER} · Matr. 202400582
            </div>
          ) : (
            <>
              <div className="flex-1 min-w-48">
                <FormField label="Usuário">
                  <input
                    placeholder="Busque por nome ou matrícula"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </FormField>
              </div>
              <div className="w-28">
                <FormField label="Exibir linhas">
                  <Select
                    value={size}
                    onChange={(value) => {
                      setSize(value);
                      setPage(0);
                    }}
                    options={["5", "10", "20"]}
                  />
                </FormField>
              </div>
              <Button
                onClick={() => {
                  setFilter({ library, query });
                  setPage(0);
                }}
              >
                <Search size={15} />
                Aplicar filtros
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  setLibrary(ALL_LIBRARIES);
                  setQuery("");
                  setFilter({ library: ALL_LIBRARIES, query: "" });
                  setPage(0);
                }}
              >
                Limpar
              </Button>
            </>
          )}
        </div>
      </Panel>
      <Panel>
        <SectionTitle
          title={personal ? "Seus livros em atraso" : "Empréstimos em atraso"}
          extra={`${rows.length} empréstimos`}
        />
        {!personal && (
          <div className="px-4 pb-3 flex">
            <div className="bg-slate-100 p-1 rounded-md flex">
              {["Por Empréstimo", "Por Usuário"].map((value, index) => (
                <button
                  key={value}
                  onClick={() => {
                    setGroup(Boolean(index));
                    setPage(0);
                  }}
                  className={`px-5 py-2 rounded text-xs ${group === Boolean(index) ? "bg-white text-primary font-semibold shadow-sm" : "text-muted"}`}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>
        )}
        <Table
          headers={
            personal
              ? [
                  "Capa e Título",
                  "Biblioteca",
                  "Data Prevista",
                  "Dias em Atraso",
                ]
              : group
                ? ["Usuário", "Empréstimos", "Maior atraso"]
                : [
                    "Livro",
                    "Código do Exemplar",
                    "Usuário",
                    "Biblioteca",
                    "Data Prevista",
                    "Dias em Atraso",
                    "Ação",
                  ]
          }
        >
          {rows.length === 0 ? (
            <EmptyTable />
          ) : group && !personal ? (
            names
              .slice(page * Number(size), (page + 1) * Number(size))
              .map((name) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{rows.filter((loan) => loan.person === name).length}</td>
                  <td>
                    <Badge tone="red">
                      {Math.max(
                        ...rows
                          .filter((loan) => loan.person === name)
                          .map((loan) => loan.days),
                      )}{" "}
                      dias
                    </Badge>
                  </td>
                </tr>
              ))
          ) : (
            rows
              .slice(
                personal ? 0 : page * Number(size),
                personal ? rows.length : (page + 1) * Number(size),
              )
              .map((loan) => (
                <tr key={loan.id}>
                  <td>
                    {personal ? (
                      <div className="flex gap-3 items-center">
                        <div className="w-12 shrink-0 [&>div]:!w-12">
                          <BookCover id={loan.book} />
                        </div>
                        <BookName id={loan.book} />
                      </div>
                    ) : (
                      <BookName id={loan.book} />
                    )}
                  </td>
                  {!personal && (
                    <>
                      <td>
                        <Badge tone="gray">{loan.code}</Badge>
                      </td>
                      <td>{loan.person}</td>
                    </>
                  )}
                  <td>{loan.library}</td>
                  <td>{dateLabel(loan.days)}</td>
                  <td>
                    <Badge tone="red">
                      {String(loan.days).padStart(2, "0")} dias
                    </Badge>
                  </td>
                  {!personal && (
                    <td>
                      <Button
                        variant="outline"
                        onClick={() => {
                          if (confirm("Confirmar devolução deste exemplar?")) {
                            returnLoan(loan.id);
                            setPage(0);
                            toast.success("Devolução registrada");
                          }
                        }}
                      >
                        <Undo2 size={13} />
                        Registrar Devolução
                      </Button>
                    </td>
                  )}
                </tr>
              ))
          )}
        </Table>
        <Pagination
          count={group && !personal ? names.length : rows.length}
          page={personal ? 0 : page}
          setPage={setPage}
          size={personal ? Math.max(1, rows.length) : Number(size)}
        />
      </Panel>
      {personal && (
        <div className="mt-5 bg-[#eaf1f9] rounded-lg p-4 flex gap-3 text-primary">
          <Info size={20} />
          <div>
            <b>Como regularizar seus empréstimos</b>
            <p className="sub mt-1">
              Devolva cada exemplar no balcão da biblioteca indicada. A equipe
              registrará a devolução para você.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
