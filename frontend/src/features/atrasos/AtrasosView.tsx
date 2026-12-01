import { BookOpen, Building2, Info, Search, Undo2, Users } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { toLibrary, toOverdueLoan } from "@/api/adapters";
import { libraryApi } from "@/api/library-api";
import { BookCover } from "@/components/shared/BookCover";
import { BookName } from "@/components/shared/BookName";
import { EmptyTable } from "@/components/shared/EmptyTable";
import { FormField } from "@/components/shared/FormField";
import { LibrarySelect } from "@/components/shared/LibrarySelect";
import { LoadingIndicator, LoadingTableRow } from "@/components/shared/LoadingIndicator";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel, SectionTitle } from "@/components/shared/Panel";
import { StatCard, StatsGrid } from "@/components/shared/StatCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Table } from "@/components/ui/Table";
import { useApi } from "@/hooks/use-api";
import { ALL_LIBRARIES } from "@/lib/constants";
import type { OverdueLoan } from "@/types/library";

const CURRENT_USER_CPF = import.meta.env.VITE_CURRENT_USER_CPF || "";

export function AtrasosView({ personal = false }: { personal?: boolean }) {
  const [library, setLibrary] = useState(ALL_LIBRARIES);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState({ library: ALL_LIBRARIES, query: "" });
  const [size, setSize] = useState("10");
  const [page, setPage] = useState(0);
  const [group, setGroup] = useState(false);
  const [returning, setReturning] = useState<string>();

  const loadLibraries = useCallback(
    async () => (await libraryApi.getLibraries()).map(toLibrary),
    [],
  );
  const {
    data: libraries = [],
    loading: librariesLoading,
    error: librariesError,
  } = useApi(loadLibraries);
  const activeLibrary = personal ? library : filter.library;
  const libraryId = libraries.find(
    (item) => item.name === activeLibrary,
  )?.id;
  const loadLoans = useCallback(async (): Promise<OverdueLoan[]> => {
    if (personal) {
      const rows = await libraryApi.getUserOverdues(
        CURRENT_USER_CPF,
        libraryId,
      );
      return rows.map((item, index) => ({
        copyId: `usuario-${index}-${item.livro}`,
        title: item.livro,
        person: "",
        library: item.biblioteca,
        expectedReturn: item.data_prevista,
        overdueDays: Number(item.dias_atraso),
      }));
    }
    return (await libraryApi.getOverdueLoans(libraryId, 500)).map(
      toOverdueLoan,
    );
  }, [libraryId, personal]);
  const {
    data: loans = [],
    loading: loansLoading,
    error: loansError,
    reload: reloadLoans,
  } = useApi(loadLoans);
  const rows = useMemo(
    () =>
      loans
        .filter((loan) =>
          personal
            ? true
            : loan.person.toLowerCase().includes(filter.query.toLowerCase()),
        )
        .sort((a, b) => b.overdueDays - a.overdueDays),
    [filter.query, loans, personal],
  );
  const names = [...new Set(rows.map((loan) => loan.person))];
  const loading = librariesLoading || loansLoading;
  const error = librariesError ?? loansError;

  return (
    <>
      <PageHeader
        title={personal ? "Meus Atrasados" : "Atrasados"}
        description={
          personal
            ? "Confira seus empréstimos pendentes e organize suas próximas devoluções."
            : "Acompanhe os empréstimos em atraso."
        }
      />
      <StatsGrid>
        <StatCard
          loading={loading}
          label={personal ? "Livros em atraso" : "Empréstimos em atraso"}
          value={String(rows.length).padStart(2, "0")}
          description="Exemplares aguardando devolução"
          icon={<BookOpen size={18} />}
        />
        <StatCard
          loading={loading}
          label={personal ? "Maior atraso" : "Usuários com pendências"}
          value={
            personal
              ? `${Math.max(0, ...rows.map((loan) => loan.overdueDays))} dias`
              : new Set(rows.map((loan) => loan.person)).size
          }
          description={
            personal
              ? "Prazo de devolução vencido"
              : "Com pelo menos um empréstimo em atraso"
          }
          icon={<Users size={18} />}
        />
        <StatCard
          loading={loading}
          label={personal ? "Bibliotecas" : "Bibliotecas envolvidas"}
          value={String(
            new Set(rows.map((loan) => loan.library)).size,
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
                libraries={libraries}
                value={library}
                onChange={(value) => {
                  setLibrary(value);
                  setPage(0);
                }}
                loading={librariesLoading}
              />
            </FormField>
          </div>
          {personal ? (
            <div className="flex-1 text-right sub">
              Exibindo apenas seus empréstimos
            </div>
          ) : (
            <>
              <div className="flex-1 min-w-48">
                <FormField label="Usuário">
                  <input
                    placeholder="Busque por nome"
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
      {error && (
        <Panel className="p-4 mb-4 text-red-600">
          Não foi possível carregar os atrasos: {error.message}
        </Panel>
      )}
      <Panel>
        <SectionTitle
          title={personal ? "Seus livros em atraso" : "Empréstimos em atraso"}
          extra={
            loading ? (
              <LoadingIndicator label="Carregando" />
            ) : (
              `${rows.length} empréstimos`
            )
          }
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
              ? ["Capa e Título", "Biblioteca", "Data Prevista", "Dias em Atraso"]
              : group
                ? ["Usuário", "Empréstimos", "Maior atraso"]
                : ["Livro", "Código do Exemplar", "Usuário", "Biblioteca", "Data Prevista", "Dias em Atraso", "Ação"]
          }
        >
          {loading ? (
            <LoadingTableRow colSpan={personal ? 4 : group ? 3 : 7} />
          ) : rows.length === 0 ? (
            <EmptyTable />
          ) : group && !personal ? (
            names
              .slice(page * Number(size), (page + 1) * Number(size))
              .map((name) => {
                const userLoans = rows.filter((loan) => loan.person === name);
                return (
                  <tr key={name}>
                    <td>{name}</td>
                    <td>{userLoans.length}</td>
                    <td>
                      <Badge tone="red">
                        {Math.max(...userLoans.map((loan) => loan.overdueDays))} dias
                      </Badge>
                    </td>
                  </tr>
                );
              })
          ) : (
            rows
              .slice(
                personal ? 0 : page * Number(size),
                personal ? rows.length : (page + 1) * Number(size),
              )
              .map((loan) => (
                <tr key={loan.copyId}>
                  <td>
                    {personal ? (
                      <div className="flex gap-3 items-center">
                        <div className="w-12 shrink-0 [&>div]:!w-12">
                          <BookCover title={loan.title} />
                        </div>
                        <BookName title={loan.title} />
                      </div>
                    ) : (
                      <BookName title={loan.title} />
                    )}
                  </td>
                  {!personal && (
                    <>
                      <td><Badge tone="gray">{loan.copyId}</Badge></td>
                      <td>{loan.person}</td>
                    </>
                  )}
                  <td>{loan.library}</td>
                  <td>{new Date(loan.expectedReturn).toLocaleDateString("pt-BR")}</td>
                  <td><Badge tone="red">{loan.overdueDays} dias</Badge></td>
                  {!personal && (
                    <td>
                      <Button
                        variant="outline"
                        disabled={returning === loan.copyId}
                        onClick={async () => {
                          setReturning(loan.copyId);
                          try {
                            const success = await libraryApi.returnLoan(
                              loan.copyId,
                            );
                            if (!success) throw new Error();
                            setPage(0);
                            reloadLoans();
                            toast.success("Devolução registrada");
                          } catch {
                            toast.error("Não foi possível registrar a devolução");
                          } finally {
                            setReturning(undefined);
                          }
                        }}
                      >
                        <Undo2 size={13} />
                        {returning === loan.copyId
                          ? "Registrando..."
                          : "Registrar Devolução"}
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
        <div className="mt-5 bg-primary-soft rounded-lg p-4 flex gap-3 text-primary">
          <Info size={20} />
          <div>
            <b>Como regularizar seus empréstimos</b>
            <p className="sub mt-1">
              Devolva cada exemplar no balcão da biblioteca indicada.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
